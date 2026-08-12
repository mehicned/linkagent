=== Linkagent - Internal Link Suggestions and Orphan Pages ===
Contributors: mehicned
Tags: internal links, internal linking, seo, link suggestions, orphan pages
Requires at least: 5.8
Tested up to: 7.0
Stable tag: 1.0.0
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Find the posts nothing links to, free and offline. Then let Linkagent suggest the internal links to fix them and serve the ones you approve.

== Description ==

Internal linking is the highest-leverage SEO work almost nobody keeps up with. Every post you publish starts out with nothing pointing at it, and fixing that by hand stops happening about three weeks after any audit.

This plugin does two things.

**1. It finds your orphan posts, with no account and no signup.**

Under Tools, then Internal links, you get a report of every published post and page that has no links pointing at it from inside your other content. Links in menus, sidebars and footers are deliberately ignored, because they appear on every page and so say nothing about which posts matter. The whole report runs on your own site: nothing is sent anywhere.

**2. It serves the internal links you approve in Linkagent.**

Linkagent crawls your site, models what each page is about, and finds the links that should exist between related pages. Anchor text is never generated: a suggestion only exists if the phrase already appears word-for-word in the source sentence. You approve the ones you want, and this plugin adds the small script that serves them.

What the script does:

* Injects approved links by wrapping text already on the page. It never rewrites or adds content.
* Skips headings, navigation, existing links, buttons, forms, and code blocks.
* Loads deferred and works while the browser is idle. About 2 KB, no layout shift.
* New posts get linked automatically on every re-crawl. Your approvals always carry over.

Linkagent is open source. The platform is AGPL-3.0 and the embed script is MIT. You can read every line of the code that runs on your site, or self-host the whole thing. The source is at https://github.com/mehicned/linkagent.

= External services =

The orphan report needs no external service: it runs entirely inside your WordPress install.

Link delivery does use one. When you save a site key, this plugin adds a script tag pointing at the Linkagent service (linkagent.app by default, or your own instance if you self-host). That script is what serves your approved links, and it is loaded from the service because the approved link set lives there and changes whenever you approve or reject a suggestion.

What is sent to the service, and when:

* On each public page view, the browser requests the script and the approved link set for your site key. The request carries your site key and the address of the page being viewed.
* When a visitor clicks an injected link, the script sends a counter: the site key, and the two page paths involved. No cookies, no visitor identity, no fingerprinting.
* Nothing is sent at all until you save a site key, and removing the key stops it completely.

Service: Linkagent, https://linkagent.app
Terms: https://linkagent.app/terms
Privacy policy: https://linkagent.app/privacy

Crawling of your site happens on the Linkagent service, not through this plugin, and only for sites you add to your own account.

== Installation ==

1. Install and activate the plugin.
2. Open Tools, then Internal links. The orphan report works immediately, with no account.
3. To fix them automatically, add your site at linkagent.app (there is a free no-signup scan to try first; hosted plans start at $29/month, or self-host the open source platform for free).
4. Copy the site key from the Install page in the dashboard.
5. Paste it in Settings, then Linkagent, and save.

== Frequently Asked Questions ==

= Does the orphan report need an account? =

No. It reads your own published content and works entirely inside WordPress. Nothing is sent to any server.

= Why don't menu and footer links count? =

Because they sit on every page. A link that appears everywhere tells search engines nothing about which posts are important, which is exactly why a post whose only inbound links are boilerplate behaves like an orphan.

= Does this change my content? =

No. Links are added by wrapping words that already exist on the page. Your content is never rewritten.

= Will it slow my site down? =

The script is about 2 KB, loads deferred, makes one small cached request, and touches the page only when the browser is idle.

= Do the links count for SEO? =

Google renders JavaScript, so injected links are seen and counted. If you prefer links in the raw HTML, Linkagent also offers a JSON export you can apply server side.

= How much does it cost? =

The plugin is free, including the orphan report. The Linkagent platform offers a free no-signup site scan; hosted plans start at $29/month, and because the platform is open source (AGPL-3.0) you can also self-host it for free and point this plugin at your own instance.

= How do I self-host? =

Set the Server field in the plugin settings to your own Linkagent instance. The code is at github.com/mehicned/linkagent.

== Screenshots ==

1. The internal links report: every published post and page with nothing pointing at it, and how many internal links your content actually has.
2. Settings, where the site key from your Linkagent dashboard goes. Self-hosters point the Server field at their own instance.

== Changelog ==

= 1.0.0 =
* First release: internal link report with orphan detection, and delivery of approved Linkagent links.
