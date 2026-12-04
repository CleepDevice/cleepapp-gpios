/**
 * Gpios service
 * Handle gpios module requests
 */
angular
.module('Cleep')
.service('gpiosService', ['$q', 'rpcService', 'cleepService',
function($q, rpcService, cleepService) {
    var self = this;

    /**
     * Init module devices
     */
    self.initDevices = function(devices) {
        for (var uuid in devices) {
            if (devices[uuid].on) {
                devices[uuid].__widget.mdcolors = '{background:"default-accent-400"}';
            }
        }

        return devices;
    };

    /**
     * Return raspi gpios (according to board version)
     */
    self.getRaspiGpios = function() {
        return rpcService.sendCommand('get_raspi_gpios', 'gpios');
    };

    /**
     * Return list of assigned gpios
     */
    self.getAssignedGpios = function() {
        return rpcService.sendCommand('get_assigned_gpios', 'gpios');
    };

    /**
     * Return gpios usage
     */
    self.getPinsUsage = function() {
        return rpcService.sendCommand('get_pins_usage', 'gpios');
    };

    /**
     * Reload module config + devices after a mutation
     */
    self.__reloadAfterChange = function() {
        return $q.all([
            cleepService.reloadModuleConfig('gpios'),
            cleepService.reloadDevices(),
        ]);
    };

    /**
     * Add new gpio
     */
    self.addGpio = function(name, gpio, mode, keep, inverted) {
        return rpcService.sendCommand('add_gpio', 'gpios', {
            name: name,
            gpio: gpio,
            mode: mode,
            keep: keep,
            inverted: inverted,
        }).then(function() {
            return self.__reloadAfterChange();
        });
    };

    /**
     * Delete gpio
     */
    self.deleteGpio = function(uuid) {
        return rpcService.sendCommand('delete_gpio', 'gpios', {device_uuid: uuid})
            .then(function() {
                return self.__reloadAfterChange();
            });
    };

    /**
     * Update device
     */
    self.updateGpio = function(uuid, name, keep, inverted) {
        return rpcService.sendCommand('update_gpio', 'gpios', {
            device_uuid: uuid,
            name: name,
            keep: keep,
            inverted: inverted,
        }).then(function() {
            return self.__reloadAfterChange();
        });
    };

    /**
     * Turn on specified gpio
     */
    self.turnOn = function(uuid) {
        return rpcService.sendCommand('turn_on', 'gpios', {device_uuid: uuid});
    };

    /**
     * Turn off specified gpio
     */
    self.turnOff = function(uuid) {
        return rpcService.sendCommand('turn_off', 'gpios', {device_uuid: uuid});
    };
}]);
