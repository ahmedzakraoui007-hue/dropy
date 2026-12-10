<?php
/**
 * Plugin Name: Paramini – suivi des commandes
 * Plugin URI: https://paramin.dropy.store/espace-para/abonnement
 * Description: Indique à Paramini quelles commandes viennent de ses visiteurs. Aucune donnée personnelle du client n'est envoyée : seulement le numéro de commande, le montant et l'identifiant du clic.
 * Version: 1.0.2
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
        'domain' => COOKIE_DOMAIN,
        'secure' => is_ssl(),
        'httponly' => true,
        'samesite' => 'Lax',
    ));
});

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
    paramin_conversions_maybe_send($order);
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
        return false;
    }
    $payload['key'] = $key;
    $response = wp_remote_post(PARAMIN_CONVERSIONS_ENDPOINT, array(
        'timeout' => 8,
        'headers' => array('Content-Type' => 'application/json'),
        'body' => wp_json_encode($payload),
    ));
    if (is_wp_error($response)) {
        return false;
    }
    $code = (int) wp_remote_retrieve_response_code($response);
    update_option('paramin_conversions_last', array('time' => time(), 'code' => $code, 'body' => substr((string) wp_remote_retrieve_body($response), 0, 200)), false);
    return $code >= 200 && $code < 300;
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
    $clid = $order->get_meta('_paramin_clid');
    $net = round((float) $order->get_total() - (float) $order->get_total_refunded(), 3);
    $previous = $order->get_meta('_paramin_net');
    if (!$clid || ($order->get_meta('_paramin_sent') && $previous !== '' && (float) $previous === $net)) {
        return;
    }
    if (!in_array($order->get_status(), array('processing', 'completed', 'on-hold'), true)) {
        return;
    }
    $ok = paramin_conversions_post(array(
        'click' => $clid,
        'order' => (string) $order->get_order_number(),
        'total' => $net,
        'items' => (int) $order->get_item_count(),
        'currency' => $order->get_currency(),
    ));
    if ($ok) {
        $order->update_meta_data('_paramin_sent', time());
        $order->update_meta_data('_paramin_net', $net);
        $order->save();
    } else {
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
            $ok = paramin_conversions_post(array('order' => (string) $order->get_order_number(), 'cancel' => true));
            if ($ok) {
                $order->delete_meta_data('_paramin_sent');
                $order->save();
            } else {
                paramin_schedule_retry($order, $attempt);
            }
        }
        return;
    }
    paramin_conversions_maybe_send($order, $attempt);
}

add_action('woocommerce_order_refunded', 'paramin_sync_conversion', 20, 1);
add_action('paramin_retry_conversion', 'paramin_sync_conversion', 10, 2);
add_action('woocommerce_order_status_changed', 'paramin_sync_conversion', 20, 1);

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
    $last = get_option('paramin_conversions_last');
    ?>
    <div class="wrap">
        <h1>Paramini – suivi des commandes</h1>
        <p>Collez la clé affichée dans votre espace Paramini, onglet « Abonnement ». Les commandes passées par un visiteur venu de Paramini dans les 30 jours seront comptées automatiquement.</p>
        <form method="post" action="options.php">
            <?php settings_fields('paramin_conversions'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="paramin_conversions_key">Clé Paramini</label></th>
                    <td><input name="paramin_conversions_key" id="paramin_conversions_key" type="text" class="regular-text code" value="<?php echo esc_attr(get_option('paramin_conversions_key', '')); ?>" autocomplete="off"></td>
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
