<?php

class Tarea
{
    public $titulo;
    public $completada;

    public function __construct($titulo, $completada = false)
    {
        $this->titulo = $titulo;
        $this->completada = $completada;
    }
}

class GestorTareas
{
    private $lista = [];

    public function agregarTarea(Tarea $t)
    {
        $this->lista[] = $t;
    }

    public function listarPendientes()
    {
        foreach ($this->lista as $tarea) {
            if ($tarea->completada === false) {
                echo $tarea->titulo . "\n";
            }
        }
    }
}

// Ejemplo de uso:
$gestor = new GestorTareas();
$gestor->agregarTarea(new Tarea('Comprar alimentos', false));
$gestor->agregarTarea(new Tarea('Pagar facturas', true));
$gestor->agregarTarea(new Tarea('Enviar informe', false));

$gestor->listarPendientes();
