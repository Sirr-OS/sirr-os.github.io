---
layout: page
title: Download
app: Download
icon: download
permalink: /download/
description: Get the latest SirrOS image for the PinePhone Pro.
---
<div class="store">
  <img src="{{ '/assets/icons/phone.svg' | relative_url }}" alt="" width="88" height="88">
  <div>
    <h2>SirrOS</h2>
    <p class="muted">{{ site.sirr.base }} · {{ site.sirr.shell }} · {{ site.sirr.device }}</p>
    <a class="btn btn--accent" href="{{ site.sirr.download_url }}" target="_blank" rel="noopener noreferrer">Download image</a>
  </div>
</div>

<h2 class="list-title">Install</h2>
<div class="card prose" markdown="1">
1. Download the latest SirrOS image.
2. Flash it to your device (e.g. the PinePhone Pro) with `dd` or Etcher:

   ```bash
   xzcat sirros-*.img.xz | sudo dd of=/dev/sdX bs=4M status=progress conv=fsync
   ```

3. Boot it. On first boot SirrOS re-keys the LUKS volume — let it finish. Read [Luks and SirrLuks]({% post_url 2026-1-2-Luks-and-SirrLuks %}) first.
4. Change the default disk passphrase right away.
</div>

<p class="muted small">Always verify the checksum of the image before flashing it.</p>
