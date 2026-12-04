/**
 * Gpios config component
 * Handle gpios configuration
 */
angular
.module('Cleep')
.directive('gpiosConfigComponent', ['$rootScope', 'gpiosService', 'cleepService', 'toastService', 'confirmService', '$mdDialog',
function($rootScope, gpiosService, cleepService, toast, confirm, $mdDialog) {

    var gpiosConfigController = function() {
        var self = this;
        self.raspiGpios = [];
        self.devices = [];
        self.name = '';
        self.mode = 'input';
        self.keep = false;
        self.inverted = false;
        self.gpioUpdate = false;
        self.selectedGpios = [{gpio: null, label: 'wire'}];
        self._unsubscribers = [];

        self.$onInit = function() {
            cleepService.getModuleConfig('gpios')
                .then(function(config) {
                    self.raspiGpios = config.raspi_gpios;
                });

            var actions = [{
                icon: 'plus',
                callback: self.openAddDialog,
                tooltip: 'Add gpio'
            }];
            $rootScope.$broadcast('enableFab', actions);
        };

        self.$onDestroy = function() {
            (self._unsubscribers || []).forEach(function(off) {
                if (typeof off === 'function') {
                    off();
                }
            });
            self._unsubscribers = [];
        };

        self._resetValues = function() {
            self.name = '';
            self.selectedGpios = [{gpio: null, label: 'wire'}];
            self.mode = 'input';
            self.keep = false;
            self.inverted = false;
        };

        self.closeDialog = function() {
            if (!self.name || !self.name.length) {
                toast.error('Please fill the gpio name');
                return;
            }
            if (!self.gpioUpdate && (!self.selectedGpios[0] || !self.selectedGpios[0].gpio)) {
                toast.error('Please select a gpio pin');
                return;
            }
            $mdDialog.hide();
        };

        self.cancelDialog = function() {
            $mdDialog.cancel();
        };

        self._openDialog = function() {
            return $mdDialog.show({
                controller: function() { return self; },
                controllerAs: '$ctrl',
                templateUrl: 'gpio.dialog.html',
                parent: angular.element(document.body),
                clickOutsideToClose: false,
                fullscreen: true
            });
        };

        self.openAddDialog = function() {
            self.gpioUpdate = false;
            self._openDialog()
                .then(function() {
                    return gpiosService.addGpio(
                        self.name,
                        self.selectedGpios[0].gpio,
                        self.mode,
                        self.keep,
                        self.inverted
                    );
                })
                .then(function() {
                    toast.success('Gpio added');
                })
                .finally(function() {
                    self._resetValues();
                });
        };

        self.openUpdateDialog = function(device) {
            self.name = device.name;
            self.selectedGpios = [{gpio: device.gpio, label: 'gpio'}];
            self.mode = device.mode;
            self.keep = device.keep;
            self.inverted = device.inverted;

            self.gpioUpdate = true;
            self._openDialog()
                .then(function() {
                    return gpiosService.updateGpio(
                        device.uuid,
                        self.name,
                        self.keep,
                        self.inverted
                    );
                })
                .then(function() {
                    toast.success('Gpio updated');
                })
                .finally(function() {
                    self._resetValues();
                });
        };

        self.openDeleteDialog = function(device) {
            confirm.open('Delete gpio?', null, 'Delete')
                .then(function() {
                    return gpiosService.deleteGpio(device.uuid);
                })
                .then(function() {
                    toast.success('Gpio deleted');
                });
        };

        self._unsubscribers.push($rootScope.$watchCollection(
            function() { return cleepService.devices; },
            function(newDevices) {
                if (Object.keys(newDevices || {}).length) {
                    self.devices = newDevices
                        .filter(function(device) { return device.module === 'gpios'; })
                        .map(function(device) {
                            return {
                                icon: 'video-input-component',
                                title: self.getDeviceTitle(device),
                                subtitle: self.getDeviceSubtitle(device),
                                clicks: [
                                    {
                                        icon: 'pencil',
                                        tooltip: (device.owner === 'gpios'
                                            ? 'Edit'
                                            : 'Gpios app is not owner of the gpio'),
                                        disabled: device.owner !== 'gpios',
                                        click: self.openUpdateDialog,
                                        meta: { device: device },
                                    },
                                    {
                                        icon: 'delete',
                                        tooltip: (device.owner === 'gpios'
                                            ? 'Delete'
                                            : 'Gpios app is not owner of the gpio'),
                                        disabled: device.owner !== 'gpios',
                                        click: self.openDeleteDialog,
                                        meta: { device: device },
                                    }
                                ],
                            };
                        });
                } else {
                    self.devices = [];
                }
            }
        ));

        self.getDeviceTitle = function(device) {
            return '<strong>' + device.name + '</strong>: current value ' + (device.on ? 'ON' : 'OFF');
        };

        self.getDeviceSubtitle = function(device) {
            return 'Gpio: ' + device.gpio
                + ', mode: ' + device.mode
                + ', save state: ' + device.keep
                + ', inverted: ' + device.inverted;
        };
    };

    return {
        templateUrl: 'gpios.config.html',
        replace: true,
        scope: true,
        controller: gpiosConfigController,
        controllerAs: 'gpiosCtl',
    };
}]);
