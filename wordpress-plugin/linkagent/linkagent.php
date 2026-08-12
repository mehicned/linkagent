<?php
/**
 * Plugin Name: Linkagent - Internal Link Suggestions and Orphan Pages
 * Plugin URI: https://github.com/mehicned/linkagent
 * Description: Internal linking on autopilot. Finds the published posts nothing links to, and serves approved internal links by wrapping text already on your pages. No content rewrites, no layout shift.
 * Version: 1.0.0
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * Author: Linkagent
 * Author URI: https://github.com/mehicned/linkagent
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: linkagent
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const LINKAGENT_DEFAULT_HOST = 'https://linkagent.app';
const LINKAGENT_REPORT_TRANSIENT = 'linkagent_link_report';
const LINKAGENT_REPORT_TTL = 12 * HOUR_IN_SECONDS;
const LINKAGENT_MAX_POSTS = 500;

function linkagent_get_key() {
	return trim( (string) get_option( 'linkagent_site_key', '' ) );
}

function linkagent_get_host() {
	$host = trim( (string) get_option( 'linkagent_host', '' ) );
	return $host ? untrailingslashit( esc_url_raw( $host ) ) : LINKAGENT_DEFAULT_HOST;
}

/**
 * Enqueue the embed script on public pages.
 */
function linkagent_enqueue_script() {
	if ( is_admin() || is_feed() || is_preview() ) {
		return;
	}
	if ( ! linkagent_get_key() ) {
		return;
	}
	// No version string on purpose: the script is served by the Linkagent
	// service, which versions and cache-busts it itself. A ?ver here would
	// only fight that.
	// phpcs:disable WordPress.WP.EnqueuedResourceParameters.MissingVersion
	wp_enqueue_script(
		'linkagent',
		linkagent_get_host() . '/linkagent.js',
		array(),
		null,
		true
	);
	// phpcs:enable WordPress.WP.EnqueuedResourceParameters.MissingVersion
}
add_action( 'wp_enqueue_scripts', 'linkagent_enqueue_script' );

/**
 * The script identifies the site by a data attribute, and must not block
 * rendering. WordPress has no enqueue argument for either before 6.3, so both
 * are added to the tag itself.
 */
function linkagent_script_tag( $tag, $handle ) {
	if ( 'linkagent' !== $handle ) {
		return $tag;
	}
	$key = linkagent_get_key();
	if ( ! $key ) {
		return $tag;
	}
	return str_replace(
		' src=',
		' data-key="' . esc_attr( $key ) . '" defer src=',
		$tag
	);
}
add_filter( 'script_loader_tag', 'linkagent_script_tag', 10, 2 );

/* -------------------------------------------------------------------------
 * Internal link report
 *
 * Runs entirely on this site, with no account and no network calls: it reads
 * the links inside your published content and works out which posts nothing
 * points at. Links in menus, sidebars and footers are deliberately ignored,
 * because they sit on every page and so say nothing about which posts matter.
 * ---------------------------------------------------------------------- */

/**
 * Build the inbound-link counts for published posts and pages.
 *
 * @return array{generated:int,total:int,orphans:array,linked:int,internal_links:int}
 */
function linkagent_build_report() {
	$posts = get_posts(
		array(
			'post_type'        => array( 'post', 'page' ),
			'post_status'      => 'publish',
			'numberposts'      => LINKAGENT_MAX_POSTS,
			'orderby'          => 'date',
			'order'            => 'DESC',
			'suppress_filters' => false,
		)
	);

	$inbound  = array();
	$titles   = array();
	$permalinks = array();
	foreach ( $posts as $post ) {
		$inbound[ $post->ID ]    = 0;
		$titles[ $post->ID ]     = $post->post_title;
		$permalinks[ $post->ID ] = get_permalink( $post );
	}

	$home_host = wp_parse_url( home_url(), PHP_URL_HOST );
	$seen      = array();
	$total     = 0;

	foreach ( $posts as $post ) {
		if ( ! preg_match_all( '/<a\s[^>]*href=["\']([^"\']+)["\']/i', $post->post_content, $matches ) ) {
			continue;
		}
		foreach ( $matches[1] as $href ) {
			$href = html_entity_decode( trim( $href ), ENT_QUOTES, 'UTF-8' );
			if ( '' === $href || '#' === $href[0] || 0 === stripos( $href, 'mailto:' ) || 0 === stripos( $href, 'tel:' ) ) {
				continue;
			}
			// Site-relative links resolve against the home URL.
			if ( 0 === strpos( $href, '/' ) ) {
				$href = home_url( $href );
			}
			$host = wp_parse_url( $href, PHP_URL_HOST );
			if ( $host && $host !== $home_host ) {
				continue; // External link.
			}

			$target = url_to_postid( $href );
			if ( ! $target || $target === $post->ID || ! isset( $inbound[ $target ] ) ) {
				continue;
			}
			$pair = $post->ID . '>' . $target;
			if ( isset( $seen[ $pair ] ) ) {
				continue; // Same pair linked twice counts once.
			}
			$seen[ $pair ] = true;
			$inbound[ $target ]++;
			$total++;
		}
	}

	$orphans = array();
	foreach ( $inbound as $id => $count ) {
		if ( 0 === $count && (int) get_option( 'page_on_front' ) !== $id ) {
			$orphans[] = array(
				'id'    => $id,
				'title' => $titles[ $id ],
				'url'   => $permalinks[ $id ],
			);
		}
	}

	return array(
		'generated'      => time(),
		'total'          => count( $posts ),
		'orphans'        => $orphans,
		'linked'         => count( $posts ) - count( $orphans ),
		'internal_links' => $total,
	);
}

function linkagent_get_report( $force = false ) {
	if ( ! $force ) {
		$cached = get_transient( LINKAGENT_REPORT_TRANSIENT );
		if ( is_array( $cached ) ) {
			return $cached;
		}
	}
	$report = linkagent_build_report();
	set_transient( LINKAGENT_REPORT_TRANSIENT, $report, LINKAGENT_REPORT_TTL );
	return $report;
}

function linkagent_add_report_page() {
	add_management_page(
		__( 'Internal links', 'linkagent' ),
		__( 'Internal links', 'linkagent' ),
		'edit_others_posts',
		'linkagent-report',
		'linkagent_render_report_page'
	);
}
add_action( 'admin_menu', 'linkagent_add_report_page' );

function linkagent_render_report_page() {
	if ( ! current_user_can( 'edit_others_posts' ) ) {
		return;
	}

	$force = false;
	if ( isset( $_POST['linkagent_rescan'] ) && check_admin_referer( 'linkagent_rescan' ) ) {
		$force = true;
	}
	$report  = linkagent_get_report( $force );
	$orphans = $report['orphans'];
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Internal links', 'linkagent' ); ?></h1>
		<p>
			<?php esc_html_e( 'Which published posts and pages have no links pointing at them from inside your other content. Menus, sidebars and footers are ignored on purpose: they appear on every page, so they say nothing about which posts matter.', 'linkagent' ); ?>
		</p>

		<p>
			<strong><?php echo esc_html( number_format_i18n( $report['total'] ) ); ?></strong>
			<?php esc_html_e( 'published posts and pages checked', 'linkagent' ); ?> &middot;
			<strong><?php echo esc_html( number_format_i18n( $report['internal_links'] ) ); ?></strong>
			<?php esc_html_e( 'internal links found in content', 'linkagent' ); ?> &middot;
			<strong><?php echo esc_html( number_format_i18n( count( $orphans ) ) ); ?></strong>
			<?php esc_html_e( 'with nothing pointing at them', 'linkagent' ); ?>
		</p>

		<?php if ( empty( $orphans ) ) : ?>
			<div class="notice notice-success inline">
				<p><?php esc_html_e( 'Every published post and page has at least one inbound link from your content. Nicely done.', 'linkagent' ); ?></p>
			</div>
		<?php else : ?>
			<table class="widefat striped">
				<thead>
					<tr>
						<th scope="col"><?php esc_html_e( 'Post', 'linkagent' ); ?></th>
						<th scope="col"><?php esc_html_e( 'Actions', 'linkagent' ); ?></th>
					</tr>
				</thead>
				<tbody>
				<?php foreach ( $orphans as $orphan ) : ?>
					<tr>
						<td>
							<strong><?php echo esc_html( $orphan['title'] ? $orphan['title'] : __( '(no title)', 'linkagent' ) ); ?></strong><br />
							<span class="description"><?php echo esc_html( wp_make_link_relative( $orphan['url'] ) ); ?></span>
						</td>
						<td>
							<a href="<?php echo esc_url( get_edit_post_link( $orphan['id'] ) ); ?>"><?php esc_html_e( 'Edit', 'linkagent' ); ?></a> |
							<a href="<?php echo esc_url( $orphan['url'] ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'View', 'linkagent' ); ?></a>
						</td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table>
		<?php endif; ?>

		<form method="post" style="margin-top:16px">
			<?php wp_nonce_field( 'linkagent_rescan' ); ?>
			<button type="submit" name="linkagent_rescan" value="1" class="button">
				<?php esc_html_e( 'Rescan now', 'linkagent' ); ?>
			</button>
			<span class="description" style="margin-left:8px">
				<?php
				printf(
					/* translators: %s: human-readable time difference, e.g. "2 hours". */
					esc_html__( 'Last checked %s ago.', 'linkagent' ),
					esc_html( human_time_diff( $report['generated'], time() ) )
				);
				?>
			</span>
		</form>

		<hr style="margin:24px 0" />
		<h2><?php esc_html_e( 'Fix them automatically', 'linkagent' ); ?></h2>
		<p style="max-width:38em">
			<?php esc_html_e( 'This report tells you which posts are stranded. Linkagent crawls the whole site, works out which of your other posts should link to them, and picks anchor text that already appears word-for-word in your existing sentences. You approve each suggestion, and this plugin serves the approved links.', 'linkagent' ); ?>
		</p>
		<p>
			<a class="button button-primary" href="<?php echo esc_url( LINKAGENT_DEFAULT_HOST . '/internal-link-checker' ); ?>" target="_blank" rel="noopener">
				<?php esc_html_e( 'Scan this site free', 'linkagent' ); ?>
			</a>
			<a class="button" href="<?php echo esc_url( admin_url( 'options-general.php?page=linkagent' ) ); ?>">
				<?php esc_html_e( 'Plugin settings', 'linkagent' ); ?>
			</a>
		</p>
		<p class="description">
			<?php esc_html_e( 'The scan needs no account. Linkagent is open source (AGPL-3.0), so you can also run the whole platform yourself.', 'linkagent' ); ?>
		</p>
	</div>
	<?php
}

/**
 * Settings page.
 */
function linkagent_register_settings() {
	register_setting(
		'linkagent',
		'linkagent_site_key',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
	register_setting(
		'linkagent',
		'linkagent_host',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'esc_url_raw',
			'default'           => '',
		)
	);
}
add_action( 'admin_init', 'linkagent_register_settings' );

function linkagent_add_settings_page() {
	add_options_page(
		__( 'Linkagent', 'linkagent' ),
		__( 'Linkagent', 'linkagent' ),
		'manage_options',
		'linkagent',
		'linkagent_render_settings_page'
	);
}
add_action( 'admin_menu', 'linkagent_add_settings_page' );

function linkagent_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$key       = linkagent_get_key();
	$dashboard = linkagent_get_host();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Linkagent', 'linkagent' ); ?></h1>
		<p>
			<?php esc_html_e( 'Internal linking on autopilot. Crawl your site in the Linkagent dashboard, approve the links you want, and this plugin serves them on your pages.', 'linkagent' ); ?>
		</p>
		<p>
			<?php
			printf(
				/* translators: %s: link to the plugin's own internal link report. */
				wp_kses_post( __( 'No account yet? The <a href="%s">Internal links</a> report built into this plugin already works, free and offline.', 'linkagent' ) ),
				esc_url( admin_url( 'tools.php?page=linkagent-report' ) )
			);
			?>
		</p>
		<ol>
			<li><?php echo wp_kses_post( sprintf( /* translators: %s: Linkagent dashboard URL. */ __( 'Add this site at <a href="%s" target="_blank" rel="noopener">the Linkagent dashboard</a>, or self-host the open source platform.', 'linkagent' ), esc_url( $dashboard ) ) ); ?></li>
			<li><?php esc_html_e( 'Copy the site key (starts with pk_) from the Install page.', 'linkagent' ); ?></li>
			<li><?php esc_html_e( 'Paste it below and save.', 'linkagent' ); ?></li>
		</ol>
		<form action="options.php" method="post">
			<?php settings_fields( 'linkagent' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="linkagent_site_key"><?php esc_html_e( 'Site key', 'linkagent' ); ?></label></th>
					<td>
						<input name="linkagent_site_key" id="linkagent_site_key" type="text" class="regular-text code" value="<?php echo esc_attr( $key ); ?>" placeholder="pk_..." />
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="linkagent_host"><?php esc_html_e( 'Server (optional)', 'linkagent' ); ?></label></th>
					<td>
						<input name="linkagent_host" id="linkagent_host" type="url" class="regular-text code" value="<?php echo esc_attr( (string) get_option( 'linkagent_host', '' ) ); ?>" placeholder="<?php echo esc_attr( LINKAGENT_DEFAULT_HOST ); ?>" />
						<p class="description"><?php esc_html_e( 'Only change this if you self-host Linkagent.', 'linkagent' ); ?></p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
		<?php if ( $key ) : ?>
			<p><strong><?php esc_html_e( 'Status: active.', 'linkagent' ); ?></strong> <?php esc_html_e( 'The script is being served on your public pages.', 'linkagent' ); ?></p>
		<?php else : ?>
			<p><strong><?php esc_html_e( 'Status: waiting for a site key.', 'linkagent' ); ?></strong></p>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Settings link on the plugins screen.
 */
function linkagent_plugin_action_links( $links ) {
	$report   = '<a href="' . esc_url( admin_url( 'tools.php?page=linkagent-report' ) ) . '">' . esc_html__( 'Internal links', 'linkagent' ) . '</a>';
	$settings = '<a href="' . esc_url( admin_url( 'options-general.php?page=linkagent' ) ) . '">' . esc_html__( 'Settings', 'linkagent' ) . '</a>';
	array_unshift( $links, $report, $settings );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'linkagent_plugin_action_links' );

/**
 * Drop the cached report whenever content changes, so the numbers never
 * silently go stale after an edit.
 */
function linkagent_flush_report_cache() {
	delete_transient( LINKAGENT_REPORT_TRANSIENT );
}
add_action( 'save_post', 'linkagent_flush_report_cache' );
add_action( 'deleted_post', 'linkagent_flush_report_cache' );
