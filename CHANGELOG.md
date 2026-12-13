# Changelog

## [2.0.0] - 2026-12-13

### Fixed

- Update gpio on an **output** no longer starts an input watcher (pin was polled incorrectly after edit)
- `turn_on` / `turn_off` events include `on` like input callbacks (matches `EVENT_PARAMS`)
- Add dialog: require a selected pin (name alone could submit `gpio: null`)
- `$q.all` after add/update/delete now reloads config **and** devices (was called with two args instead of an array)
- Dialog: remove duplicate dead `gpios-pins-component` + debug `{{$ctrl.config.raspi_gpios}}` leftover
- Pin picker: consistent selection keys, null-safe pin data, deregister `refresh-gpios` / devices watchers on destroy
- Empty devices list clears the UI (no stale rows)
- GPIO install stays one camp: pip `RPi.GPIO==0.7.1`. `preinst` purges Debian `python3-rpi.gpio` / `python3-lgpio` / `python3-rpi-lgpio` and pip `lgpio` / `rpi-lgpio` so they are not mixed in. Bullseye (CI and current Cleep OS) has no `python3-lgpio` pair; migrate to apt `python3-lgpio` + `python3-rpi-lgpio` on Bookworm — see `scripts/GPIO_STACK.md`
- `preinst` also uninstalls pip `RPi.GPIO` before postinst pin (pairs with `update` InstallManifest `--ignore-installed` for image-baked distutils `0.7.0`)

### Changed

- Tooling parity with mandatory apps: `pyproject.toml` (black/isort), `.pre-commit-config.yaml`, `.codacy.yml`, leaner `.gitignore`, pytest warning filter
- Install scripts: `preinst.json` / `postinst.json` / `postuninst.json`; drop legacy `.sh`
- Module URLs point to `CleepDevice/cleepapp-gpios`; typo `ouputs` → `outputs`
- Remove unused legacy `gpio.widget.js` / `.html` (widgets come from `desc.json`)
- Dialog: Cancel action + clearer validation toasts
- Install pip `RPi.GPIO==0.7.1`; `preinst` purges the other GPIO camp so deb and pip stacks are not installed together

## [1.3.0] - 2025-11-11

### Fixed
- Input does not work as expected
- There were issues restoring gpio state
- Fix issue with inverted state

### Changed
- Code improvements
- Send "on" state on on/off events to facilitate device state sync
- Properly handle volatile gpio state (not store in config file)

## [1.2.1] - 2024-11-21

### Fixed
- Fix status turning on/off output
- Fix odd/even pins on gpios ui component that was inversed

## [1.2.0] - 2024-10-16

### Changed
- Migrate to Cleep components

## [1.1.3] - 2021-07-31

### Changed
- Frontend service doesn't have to catch update events

## [1.1.2] - 2021-06-08

### Changed
- Improve command parameters check

### Fixed
- Fix issue at startup with gpio configured

## [1.1.1] - 2021-05-16

### Changed
- Backend: migrate to python3
- Backend: update after core changes
- Backend: improve unit tests + fix small issues
- Frontend: code update

## [1.1.0] - 2021-04-08

### Changed
- Improve robustness adding unit tests
- Add documentation generation
- Update after core changes
- Fox some issues

## [1.0.0] - 2019-02-16

### Changed
- First release
