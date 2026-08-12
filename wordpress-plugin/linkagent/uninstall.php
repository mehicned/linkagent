<?php
/**
 * Removes everything this plugin stored. Runs only on delete, never on
 * deactivate, so turning the plugin off keeps your site key.
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'linkagent_site_key' );
delete_option( 'linkagent_host' );
delete_transient( 'linkagent_link_report' );
