<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PropertyController extends Controller
{
    // 1. Все опубликованные квартиры (для витрины)
    public function index()
    {
        $properties = Property::published()
            ->with(['primaryImage', 'host:id,name'])
            ->latest()
            ->get();

        return response()->json($properties);
    }

    // 2. Квартиры текущего хозяина (для Host Dashboard)
    public function myProperties(Request $request)
    {
        $properties = $request->user()
            ->properties()
            ->with(['primaryImage', 'amenities'])
            ->latest()
            ->get();

        return response()->json($properties);
    }

    // 3. Детали одной квартиры
    public function show(Property $property)
    {
        $property->load(['images', 'amenities', 'host:id,name']);
        return response()->json($property);
    }

    // 4. Создание квартиры + загрузка фотографий
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'property_type' => 'required|string',
            'country' => 'required|string|max:100',
            'city' => 'required|string|max:100',
            'address' => 'required|string|max:255',
            'price_per_night' => 'required|numeric|min:1',
            'max_guests' => 'required|integer|min:1',
            'bedrooms' => 'required|integer|min:0',
            'beds' => 'required|integer|min:1',
            'bathrooms' => 'required|numeric|min:0.5',
            'status' => 'sometimes|string',
            'amenities' => 'sometimes|array',
            'images' => 'sometimes|array',
            'images.*' => 'image|max:5120', // до 5 МБ на фото
        ]);

        // Создаем квартиру (по умолчанию published, если не передано иное)
        $validated['status'] = $validated['status'] ?? 'published';
        $property = $request->user()->properties()->create($validated);

        // Привязываем удобства
        if (!empty($validated['amenities'])) {
            $property->amenities()->sync($validated['amenities']);
        }

        // Сохраняем загруженные фото
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $file) {
                $path = $file->store('properties', 'public');
                $property->images()->create([
                    'image_path' => '/storage/' . $path,
                    'is_primary' => $index === 0,
                    'sort_order' => $index,
                ]);
            }
        }


        return response()->json($property->load(['images', 'amenities']), 201);
    }

    // 5. Обновление квартиры
    public function update(Request $request, Property $property)
    {
        if ($property->host_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'property_type' => 'sometimes|string',
            'country' => 'sometimes|string|max:100',
            'city' => 'sometimes|string|max:100',
            'address' => 'sometimes|string|max:255',
            'price_per_night' => 'sometimes|numeric|min:1',
            'max_guests' => 'sometimes|integer|min:1',
            'bedrooms' => 'sometimes|integer|min:0',
            'beds' => 'sometimes|integer|min:1',
            'bathrooms' => 'sometimes|numeric|min:0.5',
            'status' => 'sometimes|string',
            'amenities' => 'sometimes|array',
        ]);

        $property->update($validated);

        if ($request->has('amenities')) {
            $property->amenities()->sync($request->amenities);
        }

        return response()->json($property->load(['images', 'amenities']));
    }

    // 6. Удаление квартиры
    public function destroy(Request $request, Property $property)
    {
        if ($property->host_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $property->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
