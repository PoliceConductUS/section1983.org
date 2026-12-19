# Every TXT value at the apex. Route 53 allows one TXT record set per name, so
# Google site verification and SPF share this resource.
resource "aws_route53_record" "google_domain_verification" {
  zone_id = local.route53_zone_id
  name    = "section1983.org"
  type    = "TXT"
  ttl     = 300
  records = [
    "google-site-verification=H4b2ysfqzZMBDNpqvb4PdnLEeGNSUAwbsiwmMZoiD9c",
    "v=spf1 include:_spf.google.com ~all",
  ]
  allow_overwrite = false
}

import {
  to = aws_route53_record.google_domain_verification
  id = "Z0278811YX63ROJ3VX8Y_section1983.org_TXT"
}
