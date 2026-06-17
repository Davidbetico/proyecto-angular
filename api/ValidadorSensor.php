<?php

class ValidadorSensor
{
    public static function analizarTemperatura($grados)
    {
        if (!is_numeric($grados) || $grados < -50 || $grados > 100) {
            throw new RangeException("Temperatura fuera del rango operativo racional: {$grados}°C");
        }

        return true;
    }
}

try {
    ValidadorSensor::analizarTemperatura(150);
} catch (RangeException $e) {
    echo $e->getMessage();
}
