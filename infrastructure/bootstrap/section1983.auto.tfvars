# Desired inputs for this stack. Terraform loads this file on every plan and apply,
# so every checkout and worktree plans against the same values.
# Secrets never go here: they live in AWS Systems Manager Parameter Store.

project_name = "section1983"
aws_region   = "us-east-1"
domain_name  = "section1983.org"

github_org  = "PoliceConductUS"
github_repo = "section1983.org"
role_name   = "section1983-github-actions"

state_bucket_force_destroy          = false
preview_bucket_force_destroy        = false
site_bucket_force_destroy           = false
enable_site_bucket_versioning       = true
public_ga_measurement_id_production = "G-K7Z2Y0JM5G"
public_ga_measurement_id_preview    = null

extra_dns_records = [
  {
    name = "@"
    type = "MX"
    ttl  = 3600
    records = [
      "1 smtp.google.com."
    ]
  },
  {
    name = "google._domainkey"
    type = "TXT"
    ttl  = 3600
    records = [
      # Over the 255-character limit for one TXT string, so it is split at \"\".
      "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAq9NE9pB1yu/xH/54RlsjxCmwh2nRQZVdhR4ZojDMecu8E0G6NREVvjx134QmnOL0wt5z7G8by1QNbKXZz9fpjdfhxm065W/ZFvQvXxMzmU4TfwQhZxhjUSH2GW9zer/5VzyotyQxjwTkMXWtb889HRY4zrE6YrZL6xXzGQWxVoobmwXy+Aik8ktnANTrmst9c\"\"WkPCCzm2oj0UnW/6PzCTkQrpo8fFCZrdx47pY4sufGar1loSQxUqLXQco29RdW9y9Wk6JyXMGbqMz7z0y5e0LndOJ2nxMiD9WM3btoWz28jZLgjw2G+Ya2h0gJmDT/Mzjj0PZ4Y1BsAkevROOsINwIDAQAB"
    ]
  }
]

public_sentry_dsn_production = "https://8a529edfc17ef459bb23f11d73ca1d0c@o4510914782953472.ingest.us.sentry.io/4510914784526336"
sentry_org                   = "institute-for-police-conduct-i"
sentry_project               = "section1983"

# Applied to every AWS resource in this stack. A resource that serves only one
# environment sets its own Environment tag.
tags = {
  Project     = "section1983.org"
  Environment = "shared"
  Stack       = "bootstrap"
  Repository  = "PoliceConductUS/section1983.org"
  ManagedBy   = "Terraform"
}
