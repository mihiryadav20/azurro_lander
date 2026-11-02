# /how-it-works — shipped copy

Source of truth. Synced to the component 2026-11-02; do not let the mini
PC, the buy-it line or the three-week timeline back in. The timeline stays
held back until one install confirms it (TIMELINE_CONFIRMED in
HowItWorks.tsx).

## Meta description (how-it-works.html)

How VAR-o1 is set up at a sports centre: a Windows PC you already have, on
the network your DVR or NVR is on. Ground outlines are per court, so one
camera can cover two courts. No video ever leaves your premises.

## Masthead

Kicker: VAR-o1 setup

Headline: Using the cameras you already have.
(Held-back variant, TIMELINE_CONFIRMED: "Live in three weeks. Using the
cameras you already have.")

Lede: No new hardware. Your cameras send us numbers, never video.

## 01 / What you need

H2: Four things, and you probably have all four.

- **Your existing CCTV**
  Every ground fully in view of a camera. Most centres already qualify.
  Some need a camera re-aimed by their installer, and we tell you exactly
  which.
- **Your NVR or DVR**
  Any recorder that offers RTSP, which almost every commercial system does.
  You give us a view-only login.
- **One network for both**
  The PC must sit on the same network as your CCTV recorder: the same
  Wi-Fi, or the same router the recorder plugs into. That network must also
  have internet, all day. A cable is best. Some centres keep CCTV on its
  own Wi-Fi with no internet. If yours does, the survey tells you exactly
  what to change. (Link: "Section 05 has a two-minute check.")
- **A PC at the centre**
  Windows 10 or 11, on during opening hours. It can be one you already use.
  If it also runs your CCTV software, tell us and we'll check it can handle
  both.

## 02 / The camera rule

H2: Every ground fully in frame. Nothing else counted.

Lede: A camera that also takes in a walkway, a seating area or the edge of
the next pitch is good security and a problem for us.

Hanging pair:
- If the frame misses part of the pitch, we miss games that happened.
- If we count the next pitch or the walkway, we count people who are not
  playing. That is the serious one, because an empty ground could read as
  busy, and that means accusing someone who did nothing wrong.

Body: So we check every camera against the ground it is meant to watch.
The whole playing surface must be in frame. Everything else in the frame
is masked out and never counted, and we record the outline we set for
every ground. If a camera cannot see the whole ground, your installer
re-aims it, or we say so instead of proceeding.

Ground outlines are per court, not per camera frame: two courts fully in
view in one frame are counted separately.

## 03 / Privacy

H2: We get numbers. Never video.

Lede: The camera feed is read on a PC at your centre, on your own network.
It counts people and sends a number.

Stack: No video is uploaded. / No video is stored in the cloud. / No video
is kept by us.

- Setup is the only time we see your cameras. We look at each view with
  your team over a screen share, and keep one still per camera to mark the
  edges of its ground.
- The PC holds one key, tied to your centre. It can send counts and read
  your own camera settings. It cannot see your bookings or any other
  centre, and it holds no password to our database.
- Strong: If someone hacked our servers tomorrow, they would find counts.
  Never pictures.

## 04 / The steps

1. **Site survey.** We map your centre: how many grounds, which camera
   sees what, which grounds you sell in combination, and how your network
   is laid out. Mostly a call, a floor plan and a screenshot of each
   camera's view.
   → You get back: whether your cameras are sufficient, what to change on
   your network if anything, and whether your PC is up to it.
2. **Your register goes live.** Centres, grounds, staff logins, pricing.
   Existing bookings imported if you have them.
   → Your team starts booking on day three. This works on its own, before
   any camera setup. From here, every booking goes into the register,
   because the register is what the cameras are checked against.
3. **Software installed.** Remotely, in about an hour, with someone from
   your team at the PC. One installer. It runs as a background service
   under its own Windows account, in a locked folder, starts with the
   machine, and restarts itself if it stops. If your internet drops, it
   keeps counting and sends the numbers when the line is back.
4. **Cameras connected and mapped.** Each camera is connected through your
   view-only login and checked against its ground. Its ground outline is
   drawn and recorded.
5. **Baseline period.** Seven to fourteen days of checking our counts
   against reality: lighting, angles, how your grounds actually get used.
6. **You check our work.** We sit with you and compare what the cameras
   counted against what your register says. Ground by ground, slot by slot.
   → You see where we agree, where we do not, and why. We do not go live
   until you have seen the evidence yourself.
7. **Flags go live.** A flag means a ground was in use with no booking.
   Every flag shows what is behind it: which ground, which half-hour, how
   much of it the ground was in use, and the most people the camera saw at
   once.
   → A flag isn't an accusation. It can be maintenance, a comped game or
   staff practice. Only your back office can clear a flag, and only with a
   written reason, which stays on record. Staff cannot clear flags.

## 05 / Installing the PC

H2: One command, one key, about an hour.

### Before the day

- Windows 10 or 11, 64-bit, with an administrator login. Pro is
  recommended, so the disk can be encrypted.
- Four or more CPU cores: an Intel Core i5 or i7, 6th generation or newer,
  or equivalent.
- 8 GB RAM. 16 GB for more than 10 cameras.
- More than 15 cameras: talk to us. That means two PCs, or one larger one.
- Free disk space: the installer is about 850 MB, and the offline sample
  spool stores counts, not video, so it stays small even offline.
  (Provisional — tighten with the Valo and SUFC numbers.)
- Quick Assist (built into Windows) or AnyDesk, so we can join you.
- The network check below passes.
- We confirm your PC during the survey.

### The network check

The PC goes on the same network as your CCTV recorder, and that network
needs internet. If a computer at your centre already shows your CCTV over
the network, that is the network to use.

Test it on the PC, on one connection:
1. Open your recorder's address in a browser (your CCTV installer knows
   it). Its login page should load.
2. Open google.com. It should load too.

Strong: If only one of them works, your CCTV is on a separate network.
Tell us before install day, and we will tell you what to change.

### Your setup key

Once your centre is in the register, we create one key for each PC. The
key ties the PC to your centre. Whoever holds it can send counts in your
cameras' name, so it never passes through the front desk: we paste it
ourselves during the install, or hand it to the owner only. It is shown
once. We can cancel it at any time, and a replacement PC gets a new key.

### Running the installer

With us on the screen share:
1. Open PowerShell as administrator: Start, type PowerShell, right-click
   it, then Run as administrator.
2. Paste this exactly as written, including https://
   `irm https://get.azurro.co.in | iex`
3. When it asks for the key, we paste it. Nothing shows on screen as it
   goes in.

Then it runs by itself. It downloads the installer (about 850 MB), checks
it has not been tampered with, installs into C:\varo, creates its own
Windows account, locks its folder and starts. Do not click inside the
PowerShell window while it runs, because that pauses it.

### When it is done

The PC shows a final check. Until your cameras are connected, the service
reads Paused. That is expected. We connect your cameras from our side, and
the PC picks them up within a few minutes.

Strong: Only run this command during a session with us. If anyone sends
you a different address to run, do not run it. Ask us.

## 06 / Timeline (held back, TIMELINE_CONFIRMED)

Day 1 site survey / Day 3 register live / Day 7 cameras and software in /
Day 7 to 21 baseline / Day 21 you review the evidence / Day 23 flags live

## Next

H2: See whether your cameras qualify.

Lede: Book a survey call. We will tell you what your site needs before you
commit to anything.

CTA: Book a survey call

## Track

The stills line to sync with /audits and the landing FAQ: one still per
camera from setup, kept to mark the edges of each ground. If
"we delete those stills once setup is done" becomes routine, it goes into
Section 03 after the setup paragraph.
