<?php

namespace App\Services;

use App\Contracts\ReviewParserInterface;
use App\Models\RestaurantSource;
use App\Services\Parsers\OtzovikParser;
use App\Services\Parsers\YandexMapsParser;
use InvalidArgumentException;

class ParserManager
{
    public function __construct(
        private readonly YandexMapsParser $yandexMapsParser,
        private readonly OtzovikParser $otzovikParser,
    ) {
    }

    public function parserFor(string $sourceName): ReviewParserInterface
    {
        return match ($sourceName) {
            'yandex_maps' => $this->yandexMapsParser,
            'otzovik' => $this->otzovikParser,

            default => throw new InvalidArgumentException(
                "Unsupported review source: {$sourceName}"
            ),
        };
    }

    public function parse(RestaurantSource $source): array
    {
        return $this->parserFor($source->source_name)->parse($source);
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. ParserManager выбирает нужный parser по source_name.

2. Если source_name = yandex_maps:
   будет использован YandexMapsParser.

3. Если source_name = otzovik:
   будет использован OtzovikParser.

4. Для замены заглушки на реальный парсер ParserManager менять не нужно.

5. ParserManager потребуется менять только если добавляется полностью новый источник,
   например 2gis.
*/