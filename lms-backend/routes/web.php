<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => config('app.name', 'EduFlow LMS'),
        'status' => 'API running',
        'version' => '1.0.0',
    ]);
});
