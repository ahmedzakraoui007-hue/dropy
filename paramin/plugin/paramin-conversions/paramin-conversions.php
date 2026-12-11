<?php
/**
 * Plugin Name: Paramini – suivi des commandes
 * Plugin URI: https://paramini.tn/espace-para/commandes
 * Description: Indique à Paramini quelles commandes viennent de ses visiteurs. Aucune donnée personnelle du client n'est envoyée : seulement le numéro de commande, le montant et l'identifiant du clic.
 * Version: 1.0.3
 * Author: Paramini
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * WC requires at least: 6.0
 * License: GPLv2 or later
 * Text Domain: paramin-conversions
 */

if (!defined('ABSPATH')) {
    exit;
}

define('PARAMIN_CONVERSIONS_ENDPOINT', 'https://paramini.tn/api/conversion');
define('PARAMIN_CONVERSIONS_COOKIE', 'paramin_clid');

add_action('before_woocommerce_init', function () {
    if (class_exists('\Automattic\WooCommerce\Utilities\FeaturesUtil')) {
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables', __FILE__, true);
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('cart_checkout_blocks', __FILE__, true);
    }
});

function paramin_conversions_clean_id($value)
{
    return substr(preg_replace('/[^A-Za-z0-9]/', '', (string) $value), 0, 40);
}

add_action('init', function () {
    if (empty($_GET['pmclid'])) {
        return;
    }
    $id = paramin_conversions_clean_id(wp_unslash($_GET['pmclid']));
    if (strlen($id) < 8) {
        return;
    }
    $_COOKIE[PARAMIN_CONVERSIONS_COOKIE] = $id;
    if (headers_sent()) {
        return;
    }
    setcookie(PARAMIN_CONVERSIONS_COOKIE, $id, array(
        'expires' => time() + 30 * DAY_IN_SECONDS,
        'path' => COOKIEPATH ? COOKIEPATH : '/',
        'domain' => COOKIE_DOMAIN ? COOKIE_DOMAIN : '',
        'secure' => is_ssl(),
        'httponly' => true,
        'samesite' => 'Lax',
    ));
});

function paramin_queue_sync($order_id)
{
    $id = (int) $order_id;
    if ($id <= 0) {
        return;
    }
    if (function_exists('as_enqueue_async_action')) {
        as_enqueue_async_action('paramin_retry_conversion', array($id, 0), 'paramin-conversions');
        return;
    }
    $args = array($id, 0);
    if (!wp_next_scheduled('paramin_retry_conversion', $args)) {
        wp_schedule_single_event(time(), 'paramin_retry_conversion', $args);
    }
}

function paramin_conversions_attach($order)
{
    if (!$order instanceof WC_Order || empty($_COOKIE[PARAMIN_CONVERSIONS_COOKIE])) {
        return;
    }
    $id = paramin_conversions_clean_id(wp_unslash($_COOKIE[PARAMIN_CONVERSIONS_COOKIE]));
    if (strlen($id) < 8) {
        return;
    }
    $order->update_meta_data('_paramin_clid', $id);
    $order->save();
    paramin_queue_sync($order->get_id());
}

add_action('woocommerce_checkout_order_processed', function ($order_id) {
    paramin_conversions_attach(wc_get_order($order_id));
}, 20, 1);

add_action('woocommerce_store_api_checkout_order_processed', function ($order) {
    paramin_conversions_attach($order);
}, 20, 1);

function paramin_conversions_post($payload)
{
    $key = trim((string) get_option('paramin_conversions_key', ''));
    if ($key === '') {
        return array('ok' => false, 'retry' => false);
    }
    $payload['key'] = $key;
    $response = wp_remote_post(PARAMIN_CONVERSIONS_ENDPOINT, array(
        'timeout' => 8,
        'headers' => array('Content-Type' => 'application/json'),
        'body' => wp_json_encode($payload),
    ));
    if (is_wp_error($response)) {
        return array('ok' => false, 'retry' => true);
    }
    $code = (int) wp_remote_retrieve_response_code($response);
    update_option('paramin_conversions_last', array('time' => time(), 'code' => $code, 'body' => substr((string) wp_remote_retrieve_body($response), 0, 200)), false);
    $ok = $code >= 200 && $code < 300;
    $retry = !$ok && ($code === 429 || $code >= 500 || $code === 0);
    return array('ok' => $ok, 'retry' => $retry);
}

function paramin_schedule_retry($order, $attempt)
{
    if ($attempt >= 5) {
        return;
    }
    $args = array($order->get_id(), $attempt + 1);
    if (!wp_next_scheduled('paramin_retry_conversion', $args)) {
        wp_schedule_single_event(time() + 300 * (2 ** $attempt), 'paramin_retry_conversion', $args);
    }
}

function paramin_conversions_maybe_send($order, $attempt = 0)
{
    $clid = paramin_conversions_clean_id($order->get_meta('_paramin_clid'));
    $net = max(0.0, round((float) $order->get_total() - (float) $order->get_total_refunded(), 3));
    $previous = $order->get_meta('_paramin_net');
    if (strlen($clid) < 8) {
        return;
    }
    if ($net <= 0.0) {
        if ($order->get_meta('_paramin_sent')) {
            $res = paramin_conversions_post(array('order' => (string) $order->get_order_number(), 'cancel' => true));
            if ($res['ok']) {
                $order->delete_meta_data('_paramin_sent');
                $order->delete_meta_data('_paramin_net');
                $order->save();
            } elseif ($res['retry']) {
                paramin_schedule_retry($order, $attempt);
            }
        }
        return;
    }
    if ($order->get_meta('_paramin_sent') && $previous !== '' && (float) $previous === $net) {
        return;
    }
    if (!in_array($order->get_status(), array('processing', 'completed', 'on-hold'), true)) {
        return;
    }
    $res = paramin_conversions_post(array(
        'click' => $clid,
        'order' => (string) $order->get_order_number(),
        'total' => $net,
        'items' => (int) $order->get_item_count(),
        'currency' => $order->get_currency(),
    ));
    if ($res['ok']) {
        $order->update_meta_data('_paramin_sent', time());
        $order->update_meta_data('_paramin_net', $net);
        $order->save();
    } elseif ($res['retry']) {
        paramin_schedule_retry($order, $attempt);
    }
}

function paramin_sync_conversion($order_id, $attempt = 0)
{
    $order = wc_get_order($order_id);
    if (!$order || !$order->get_meta('_paramin_clid')) {
        return;
    }
    if (in_array($order->get_status(), array('cancelled', 'refunded', 'failed'), true)) {
        if ($order->get_meta('_paramin_sent')) {
            $res = paramin_conversions_post(array('order' => (string) $order->get_order_number(), 'cancel' => true));
            if ($res['ok']) {
                $order->delete_meta_data('_paramin_sent');
                $order->save();
            } elseif ($res['retry']) {
                paramin_schedule_retry($order, $attempt);
            }
        }
        return;
    }
    paramin_conversions_maybe_send($order, $attempt);
}

add_action('woocommerce_order_refunded', 'paramin_queue_sync', 20, 1);
add_action('paramin_retry_conversion', 'paramin_sync_conversion', 10, 2);
add_action('woocommerce_order_status_changed', 'paramin_queue_sync', 20, 1);

add_filter('option_page_capability_paramin_conversions', function () {
    return 'manage_woocommerce';
});

add_action('admin_menu', function () {
    add_submenu_page('woocommerce', 'Paramini', 'Paramini', 'manage_woocommerce', 'paramin-conversions', 'paramin_conversions_settings_page');
});

add_action('admin_init', function () {
    register_setting('paramin_conversions', 'paramin_conversions_key', array(
        'type' => 'string',
        'sanitize_callback' => function ($value) {
            return substr(preg_replace('/[^A-Za-z0-9]/', '', (string) $value), 0, 64);
        },
    ));
});

function paramin_conversions_settings_page()
{
    if (!current_user_can('manage_woocommerce')) {
        wp_die('Accès refusé.');
    }
    $last = get_option('paramin_conversions_last');
    ?>
    <div class="wrap">
        <h1>Paramini – suivi des commandes</h1>
        <p>Collez la clé affichée dans votre espace Paramini, onglet « Commandes ». Les commandes passées par un visiteur venu de Paramini dans les 30 jours seront comptées automatiquement.</p>
        <form method="post" action="options.php">
            <?php settings_fields('paramin_conversions'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="paramin_conversions_key">Clé Paramini</label></th>
                    <td><input name="paramin_conversions_key" id="paramin_conversions_key" type="password" class="regular-text code" value="<?php echo esc_attr(get_option('paramin_conversions_key', '')); ?>" autocomplete="new-password"></td>
                </tr>
            </table>
            <?php submit_button('Enregistrer'); ?>
        </form>
        <?php if (is_array($last)) : ?>
            <p>Dernier envoi : <?php echo esc_html(wp_date('d/m/Y H:i', (int) $last['time'])); ?>, réponse <?php echo esc_html((string) $last['code']); ?> <code><?php echo esc_html((string) $last['body']); ?></code></p>
        <?php endif; ?>
    </div>
    <?php
}
