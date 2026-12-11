<?php
define('ABSPATH', __DIR__);
function add_action(...$args) {}
function add_filter(...$args) {}
function get_option(...$args) { return 'test'; }
function update_option(...$args) {}
function wp_json_encode($data) { return json_encode($data); }
function wp_remote_post($url, $args) {
    assert($url === 'https://paramini.tn/api/conversion');
    $GLOBALS['events'][] = json_decode($args['body'], true);
    return $GLOBALS['online'];
}
function is_wp_error($result) { return !$result; }
function wp_remote_retrieve_response_code($result) { return $GLOBALS['http_code'] ?? 200; }
function wp_remote_retrieve_body($result) { return '{"status":"ok"}'; }
function wp_next_scheduled($hook, $args) { return false; }
function wp_schedule_single_event($time, $hook, $args) { $GLOBALS['retry'] = $args; }
function wc_get_order($id) { return $GLOBALS['order']; }

require __DIR__ . '/../plugin/paramin-conversions/paramin-conversions.php';
$order = new class {
    public $meta = ['_paramin_clid' => 'testclick12345'];
    public $status = 'processing';
    public $refund = 0;
    function get_meta($key) { return $this->meta[$key] ?? ''; }
    function update_meta_data($key, $value) { $this->meta[$key] = $value; }
    function delete_meta_data($key) { unset($this->meta[$key]); }
    function get_status() { return $this->status; }
    function get_id() { return 1; }
    function get_order_number() { return '42'; }
    function get_total() { return 90; }
    function get_total_refunded() { return $this->refund; }
    function get_item_count() { return 2; }
    function get_currency() { return 'TND'; }
    function save() {}
};
$online = false;
paramin_sync_conversion(1);
assert($retry === [1, 1]);
$retry = null;
$online = true;
$http_code = 422;
paramin_sync_conversion(1);
assert($retry === null);
$http_code = 200;
paramin_sync_conversion(1);
paramin_sync_conversion(1);
assert(count($events) === 3);
$order->refund = 10;
paramin_sync_conversion(1);
assert($events[3]['total'] === 80.0);
$order->refund = 95;
paramin_sync_conversion(1);
assert($events[4]['cancel'] === true);
$order->refund = 10;
paramin_sync_conversion(1);
assert($events[5]['total'] === 80.0);
$order->status = 'cancelled';
paramin_sync_conversion(1);
assert($events[6]['cancel'] === true);
echo "OK\n";
