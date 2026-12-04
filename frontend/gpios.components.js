/**
 * config-gpios-pins component
 * Allow user to friendly select gpios
 *
 * Params:
 *  - selected-gpios (array): Gpios user selection. Provided value must be an array of gpios with custom label.
 *                            Selected gpio is filled in gpio attribute.
 *
 *                            Ex: [ { gpio: undefined, label: 'sensor pin1' }, { gpio: 'GPIO12', label: 'sensor pin2'} ]
 *
 *                            You can see in above example 2nd gpio is pre-selected with GPIO12.
 *                            Labels are displayed on component bottom (with automatic color) to help user.
 *
 *  - readonly (bool): enable readonly mode (user can't select a gpio)
 *
 * Events:
 *  - refresh-gpios: broadcast 'refresh-gpios' event to force component updating (used gpios). Useful when you delete
 *                   a device with gpios that are freed. No event parameters are required.
 *
 *                   Ex: $scope.$broadcast('refresh-gpios');
 */
angular
.module('Cleep')
.component('configGpiosPins', {
    template: `
    <div layout="column" layout-align="start stretch" id="{{ $ctrl.clId }}" class="config-item">
        <config-item-desc
            layout="row" layout-align="start-center"
            cl-icon="$ctrl.clIcon" cl-icon-class="$ctrl.clIconClass"
            cl-title="$ctrl.clTitle" cl-subtitle="$ctrl.clSubtitle"
        ></config-item-desc>
        <div layout="column" layout-align="center end">
            <div layout="column" layout-align="center start" layout-padding>
                <div>
                    <span ng-if="!$ctrl.readonly && $ctrl.countPins!==$ctrl.maxPins" class="gpios-board-text">
                        Click on the pin on which you have connected "{{ $ctrl.currentLabel }}":
                    </span>
                    <span ng-if="!$ctrl.readonly && $ctrl.countPins===$ctrl.maxPins" class="gpios-board-text">
                        All pins are configured.
                    </span>
                    <span ng-if="$ctrl.readonly" class="gpios-board-text gpios-board-text-readonly">
                        Readonly: update disabled
                    </span>
                </div>

                <div class="gpios-board-rev{{ $ctrl.boardRevision }}">
                    <div class="gpios-pin-board-rev{{ $ctrl.boardRevision }}">
                        <div
                            ng-click="$ctrl.onClick(pin)" style="background-color: {{ pin.color }} !important;"
                            class="gpios-default-pin"
                            ng-repeat="pin in $ctrl.odds track by $index"
                            ng-class="{'gpios-pin-dnc':pin.dnc, 'gpios-pin-5v':pin.v5, 'gpios-pin-33v':pin.v33, 'gpios-pin-gnd':pin.gnd, 'gpios-pin-assigned':pin.assigned, 'gpios-pin-selected':pin.selected, 'gpios-pin-gpio':pin.gpio}"
                        >
                            <md-tooltip ng-if="pin.v33" md-direction="top">Pin#{{ pin.pin }} +3.3v</md-tooltip>
                            <md-tooltip ng-if="pin.v5" md-direction="top">Pin#{{ pin.pin }} +5.0v</md-tooltip>
                            <md-tooltip ng-if="pin.gnd" md-direction="top">Pin#{{ pin.pin }} Ground</md-tooltip>
                            <md-tooltip ng-if="pin.gpio && pin.owner" md-direction="top">Pin#{{ pin.pin }} {{ pin.name }} - Assigned by {{ pin.owner }}</md-tooltip>
                            <md-tooltip ng-if="pin.gpio && !pin.owner" md-direction="top">Pin#{{ pin.pin }} {{ pin.name }}</md-tooltip>
                            <md-tooltip ng-if="pin.dnc" md-direction="top">Pin#{{ pin.pin }} Do not use</md-tooltip>
                            <span ng-if="pin.v33">3.3</span>
                            <span ng-if="pin.v5">5</span>
                        </div>
                        <div
                            ng-click="$ctrl.onClick(pin)"
                            style="background-color: {{pin.color}} !important;"
                            class="gpios-default-pin"
                            ng-repeat="pin in $ctrl.evens track by $index"
                            ng-class="{'gpios-pin-dnc':pin.dnc, 'gpios-pin-5v':pin.v5, 'gpios-pin-33v':pin.v33, 'gpios-pin-gnd':pin.gnd, 'gpios-pin-assigned':pin.assigned, 'gpios-pin-selected':pin.selected, 'gpios-pin-gpio':pin.gpio}"
                        >
                            <md-tooltip ng-if="pin.v33" md-direction="bottom">Pin#{{ pin.pin }} +3.3v</md-tooltip>
                            <md-tooltip ng-if="pin.v5" md-direction="bottom">Pin#{{ pin.pin }} +5.0v</md-tooltip>
                            <md-tooltip ng-if="pin.gnd" md-direction="bottom">Pin#{{ pin.pin }} Ground</md-tooltip>
                            <md-tooltip ng-if="pin.gpio && pin.owner" md-direction="bottom">Pin#{{ pin.pin }} {{ pin.name }} - Assigned by {{ pin.owner }}</md-tooltip>
                            <md-tooltip ng-if="pin.gpio && !pin.owner" md-direction="bottom">Pin#{{ pin.pin }} {{ pin.name }}</md-tooltip>
                            <md-tooltip ng-if="pin.dnc" md-direction="bottom">Pin#{{ pin.pin }} Do not use</md-tooltip>
                            <span ng-if="pin.v33">3.3</span>
                            <span ng-if="pin.v5">5</span>
                        </div>
                    </div>
                </div>

                <div layout="row">
                    <div ng-repeat="info in $ctrl.pinInfos" layout="row">
                        <div style="background-color:{{ info.color }}; width:15px; height:15px; border-radius:50%; margin-right:5px;"></div>
                        <div>
                            <span class="gpios-board-text" ng-class="{'gpios-board-text-readonly': $ctrl.readonly}">{{ info.label }}</span>
                        </div>
                        <div style="width:15px;"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `,
    bindings: {
        clTitle: '@',
        clSubtitle: '@?',
        clId: '@?',
        clIcon: '@?',
        clIconClass: '@?',
        selectedGpios: '<',
        readonly: '<?',
    },
    controller: function(gpiosService, cleepService, $scope) {
        const ctrl = this;
        ctrl.countPins = 0;
        ctrl.selectedPins = {};
        ctrl.pinInfos = [];
        ctrl.evens = [];
        ctrl.odds = [];
        ctrl.maxPins = 0;
        // Yellow-Blue-Green-Lime-DeepOrange-BlueGrey-Brown-Cyan-Pink-Teal
        ctrl.colors = ['#FFEB3B', '#2196F3', '#4CAF50', '#CDDC39', '#FF5722', '#607D8B', '#795548', '#00BCD4', '#FF80AB', '#009688'];
        ctrl.boardRevision = 3;
        ctrl.currentIndex = -1;
        ctrl.currentLabel = '';
        ctrl._offRefresh = null;

        ctrl.$onInit = function() {
            cleepService.getModuleConfig('gpios')
                .then(function(config) {
                    ctrl.boardRevision = config.revision;
                });
            ctrl._offRefresh = $scope.$on('refresh-gpios', function() {
                ctrl.updatePinsUsage().then(function() { ctrl.prepareComponent(); });
            });
        };

        ctrl.$onDestroy = function() {
            if (typeof ctrl._offRefresh === 'function') {
                ctrl._offRefresh();
                ctrl._offRefresh = null;
            }
        };

        ctrl.$onChanges = function(changes) {
            if (changes.selectedGpios && changes.selectedGpios.currentValue) {
                ctrl.maxPins = changes.selectedGpios.currentValue.length;
                ctrl.updatePinsUsage().then(function() { ctrl.prepareComponent(); });
            }
        };

        ctrl.updatePinsUsage = function() {
            return gpiosService.getPinsUsage()
                .then(function(pins) {
                    const evens = [];
                    const odds = [];
                    const data = (pins && pins.data) || {};

                    Object.keys(data).forEach(function(pinNumber) {
                        const number = parseInt(pinNumber, 10);
                        if (number % 2) {
                            ctrl.__fillGpios(odds, number, data[pinNumber]);
                        } else {
                            ctrl.__fillGpios(evens, number, data[pinNumber]);
                        }
                    });
                    evens.reverse();
                    odds.reverse();

                    ctrl.evens = evens;
                    ctrl.odds = odds;
                    ctrl.currentIndex = -1;
                    ctrl.selectedPins = {};
                });
        };

        ctrl.prepareComponent = function() {
            const pinInfos = [];
            ctrl.selectedPins = {};
            ctrl.countPins = 0;

            (ctrl.selectedGpios || []).forEach(function(selectedGpio, index) {
                if (selectedGpio.gpio) {
                    ctrl.selectedPins[selectedGpio.gpio] = true;
                    ctrl.countPins++;
                }
                pinInfos.push({
                    label: selectedGpio.label,
                    color: ctrl.colors[index % ctrl.colors.length],
                });
            });

            ctrl.pinInfos = pinInfos;
            ctrl.searchNextGpioToConfigure();
        };

        ctrl.onClick = function(pin) {
            if (ctrl.readonly) {
                return;
            }

            if (pin.gpio && !pin.assigned) {
                if (pin.selected) {
                    delete ctrl.selectedPins[pin.name];

                    for (let i = 0; i < ctrl.selectedGpios.length; i++) {
                        if (ctrl.selectedGpios[i].gpio === pin.name) {
                            ctrl.selectedGpios[i].gpio = null;
                            break;
                        }
                    }

                    pin.selected = false;
                    pin.color = null;
                    ctrl.countPins--;
                } else if (ctrl.countPins < ctrl.maxPins) {
                    ctrl.selectedPins[pin.name] = true;
                    ctrl.selectedGpios[ctrl.currentIndex].gpio = pin.name;
                    pin.selected = true;
                    pin.color = ctrl.pinInfos[ctrl.currentIndex].color;
                    ctrl.countPins++;
                }

                ctrl.searchNextGpioToConfigure();
            }
        };

        /**
         * Return pin data structure
         * (internal use)
         */
        ctrl.__getPinData = function(pin, gpio, v5, v33, dnc, gnd, assigned, owner, name) {
            var selected = false;
            var color = null;

            if (name) {
                let found = -1;
                for (let i = 0; i < ctrl.selectedGpios.length; i++) {
                    if (ctrl.selectedGpios[i].gpio === name) {
                        found = i;
                        break;
                    }
                }

                if (found >= 0) {
                    // Current pin is part of this dialog selection: show selected, allow toggle.
                    assigned = false;
                    selected = true;
                    color = ctrl.pinInfos[found] ? ctrl.pinInfos[found].color : null;
                }
            }

            return {
                pin: pin,
                name: name,
                gpio: gpio,
                v5: v5,
                v33: v33,
                dnc: dnc,
                gnd: gnd,
                assigned: assigned,
                owner: owner,
                selected: selected,
                color: color
            };
        };

        /**
         * Fill specified accumulator with pins configs
         */
        ctrl.__fillGpios = function(acc, pinNumber, pinData) {
            if (!pinData || !pinData.label) {
                return;
            }
            if (pinData.label.startsWith('GPIO')) {
                const data = ctrl.__getPinData(
                    pinNumber, true, false, false, false, false,
                    pinData.gpio && pinData.gpio.assigned,
                    pinData.gpio && pinData.gpio.owner,
                    pinData.label
                );
                acc.push(data);
            } else if (pinData.label === '5V') {
                acc.push(ctrl.__getPinData(pinNumber, false, true, false, false, false, null, null, null));
            } else if (pinData.label === '3.3V') {
                acc.push(ctrl.__getPinData(pinNumber, false, false, true, false, false, null, null, null));
            } else if (pinData.label === 'DNC') {
                acc.push(ctrl.__getPinData(pinNumber, false, false, false, true, false, null, null, null));
            } else if (pinData.label === 'GND') {
                acc.push(ctrl.__getPinData(pinNumber, false, false, false, false, true, null, null, null));
            }
        };

        /**
         * Search next gpio to configure
         * Set current label (current gpio name) and current index (of component parameter)
         */
        ctrl.searchNextGpioToConfigure = function() {
            var found = false;
            for (let i = 0; i < (ctrl.selectedGpios || []).length; i++) {
                if (!ctrl.selectedGpios[i].gpio) {
                    ctrl.currentIndex = i;
                    ctrl.currentLabel = ctrl.selectedGpios[ctrl.currentIndex].label;
                    found = true;
                    break;
                }
            }

            if (!found) {
                ctrl.currentLabel = 'All GPIOs are configured';
            }
        };
    },
});
