---
layout: page
title: About
app: About
icon: about
permalink: /about/
avatar: img/avatar.png
my-name: Commander Z3R0
also-called: Cybersecurity student
interests:
  - Cybersecurity
  - Pentesting / Red Team
  - Privacy, OpSec
  - Open Source
---
<div class="contact">
  <img class="contact__avatar" src="{{ page.avatar | relative_url }}" alt="{{ page.my-name }}" width="112" height="112">
  <h2 class="glitch" data-text="{{ page.my-name }}" data-glitch>{{ page.my-name }}</h2>
  <p class="muted">{{ page.also-called }}</p>
  <div class="contact__actions">
    <a class="pill" href="https://github.com/{{ site.author.github }}" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a class="pill" href="mailto:{{ site.author.email }}">Email</a>
    <a class="pill" href="{{ site.sirr.github_org }}" target="_blank" rel="noopener noreferrer">Sirr-OS</a>
  </div>
</div>

<h2 class="list-title">Interests</h2>
<div class="list">
{%- for i in page.interests %}
  <div class="row row--plain"><span class="mono accent">0{{ forloop.index }}</span><span>{{ i }}</span></div>
{%- endfor %}
</div>

<h2 class="list-title">Why SirrOS</h2>
<div class="card prose" markdown="1">
Throughout my years as a smartphone user and Linux enthusiast, I have often wondered if these two worlds could converge into a more powerful stream, carrying many users along with it. That's why I created this Mobian fork for the PinePhone Pro — a phone designed for privacy and freedom, where your device remains your own property, and your data stays under your control.
</div>
