# GPIO stack — Bullseye rollback (temporary)

Cleep OS and CI still run **Raspberry Pi OS Bullseye**. On Bullseye the Debian
pair `python3-lgpio` + `python3-rpi-lgpio` is **not available**, so this app
installs **pip `RPi.GPIO==0.7.1`** only (see `postinst.json` / `preinst.json`).

CI / RPi OS Lite ships Debian `python3-rpi.gpio` (= distutils `RPi.GPIO 0.7.0`).
`update` InstallManifest (≥2.0.1) must:
- purge apt packages **one at a time** (unknown Bookworm names must not abort
  purge of `python3-rpi.gpio` on Bullseye);
- allowlisted `pip_args: ["ignore-installed"]` on the gpios `postinst` pip
  entry so `RPi.GPIO==0.7.1` can overlay if purge left leftovers.

Push **update** with those fixes before expecting gpios CI install to pass.

That is a **temporary camp**. The intended modern stack is lgpio (maintained)
behind the `RPi.GPIO` API via the rpi-lgpio shim. App code already imports
`RPi.GPIO` and must keep doing so.

## When Cleep moves to Bookworm

Delete this file after the migration lands.

1. **preinst** (uninstall mode): purge the old camp only  
   - apt: `python3-rpi.gpio`  
   - pip: `RPi.GPIO`  
   Do **not** purge `python3-lgpio` / `python3-rpi-lgpio` (those are the new camp).

2. **postinst** (install mode), one camp — apt only:  
   - `python3-lgpio`  
   - `python3-rpi-lgpio`  
   No pip GPIO packages.

3. **postuninst**: reverse of postinst (purge those two apt packages).

4. Keep `from RPi.GPIO import …` in `backend/gpios.py` (and christmastree APA102).
   `python3-rpi-lgpio` provides that module name on top of lgpio.

5. Confirm CI image + device OS are Bookworm before shipping (Bullseye will fail
   with `Unable to locate package python3-lgpio` again).

## One camp rule

Never install Debian `python3-rpi.gpio` / pip `RPi.GPIO` **together with**
`python3-rpi-lgpio` / pip `rpi-lgpio` — both own the `RPi.GPIO` module name.
