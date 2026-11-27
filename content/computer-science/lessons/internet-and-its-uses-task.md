## Task

1. Describe what happens from entering `https://example.org/page` until a page is displayed. Distinguish the internet from the web.
2. A club receives an urgent message asking a treasurer to send a membership list using a link to an unfamiliar domain. The club also worries that a lost device could expose the list. Identify risks and recommend defences. Explain what each control protects against and one limitation.
3. A club sees repeated failed sign-ins to a shared account. That account is used with software that no longer receives security updates. Identify one uncertainty in the evidence and recommend two controls for the different risks.

## Model

1. The internet is interconnected infrastructure; the web consists of linked resources accessed using it. The browser obtains the IP address for `example.org` from DNS, contacts the web server using HTTPS, requests `/page` and receives HTML. It renders the HTML into a page. HTTPS protects data in transit; it does not prove that the page's claims are true.
2. The message may be phishing or social engineering. Check its tone and the link destination, and confirm the request through a previously known contact rather than through the message. Limit access to the membership list to authorised people, use strong authentication and two-step verification, and encrypt stored data to reduce the consequences of device loss. A firewall and current anti-malware reduce other risks but cannot guarantee that a user will recognise deception. Keep software updated and review privacy settings.
3. Failed sign-ins do not prove that anyone got in. Review the alerts for signs of successful access. Give each member an individual account and use multifactor authentication to protect access. Replace the unsupported software because it no longer receives fixes. Restrict access to it until the replacement is ready.

## Criteria

Include DNS, IP address, browser, server and HTML in the retrieval sequence. Identify a plausible threat without describing an attack procedure. Connect each defence to the scenario and explain a limitation; do not treat the presence of HTTPS as proof of a trustworthy sender.

For the last scenario, distinguish a failed sign-in from a confirmed compromise. Give one control for account access and a different control for software that no longer receives updates.
