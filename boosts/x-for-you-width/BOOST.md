---
name: X For You Width
sites: x.com
made: Yab
preview: https://x.com/home
checks:
  - on /home: some of main [data-pinned-timeline="for-you"][aria-selected="true"]
  - on /home: some of main [role="tablist"]
  - on /home: some of nav[aria-label="Primary"]
  - on /home: none of main:has([data-pinned-timeline="for-you"][aria-selected="true"]) + aside
---

Create a boost for x.com: for you tab only with width is fit for the display.