<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Http\Response;

class GatewayProxyController extends Controller
{
    public function parser(Request $request, ?string $path = null): Response
    {
        return $this->proxy($request, 'parser', $path);
    }

    public function analytics(Request $request, ?string $path = null): Response
    {
        return $this->proxy($request, 'analytics', $path);
    }

    private function proxy(Request $request, string $serviceName, ?string $path = null): Response
    {
        $baseUrl = config("services.microservices.{$serviceName}");

        if (!$baseUrl) {
            return response([
                'message' => "Service {$serviceName} is not configured.",
            ], 500)->header('Content-Type', 'application/json');
        }

        $targetUrl = $this->buildTargetUrl($baseUrl, $path);

        try {
            $headers = $this->filteredHeaders($request);

            $pendingRequest = Http::timeout(20)
                ->acceptJson()
                ->withHeaders($headers);

            $method = strtoupper($request->method());

            if ($this->requestHasBody($request)) {
                $contentType = $request->header('Content-Type', 'application/json');

                $pendingRequest = $pendingRequest->withBody(
                    $request->getContent(),
                    $contentType
                );
            }

            $microserviceResponse = $pendingRequest->send($method, $targetUrl, [
                'query' => $request->query(),
            ]);

            return response(
                $microserviceResponse->body(),
                $microserviceResponse->status()
            )->header(
                'Content-Type',
                $microserviceResponse->header('Content-Type', 'application/json')
            );

        } catch (ConnectionException $exception) {
            return response([
                'message' => "Gateway could not connect to {$serviceName} service.",
                'error' => $exception->getMessage(),
            ], 502)->header('Content-Type', 'application/json');
        }
    }

    private function buildTargetUrl(string $baseUrl, ?string $path): string
    {
        $baseUrl = rtrim($baseUrl, '/');
        $path = trim($path ?? '', '/');

        if ($path === '') {
            return "{$baseUrl}/api";
        }

        return "{$baseUrl}/api/{$path}";
    }

    private function filteredHeaders(Request $request): array
{
    $excludedHeaders = [
        'host',
        'content-length',
        'connection',
        'accept-encoding',

        // Входящий токен не пробрасываем как есть.
        // Gateway сам добавит внутренний service-token ниже.
        'x-service-token',
    ];

    $headers = [];

    foreach ($request->headers->all() as $name => $values) {
        if (in_array(strtolower($name), $excludedHeaders, true)) {
            continue;
        }

        $headers[$name] = implode(', ', $values);
    }

    /*
     * ВАЖНО:
     * Gateway сначала сам проверяет X-Service-Token во входящем запросе.
     * После этого Gateway обращается к Parser/Analytics как внутренний сервис
     * и сам добавляет X-Service-Token для downstream-сервисов.
     *
     * Это надёжнее, чем просто пробрасывать пользовательский заголовок дальше.
     */
    $headers['X-Service-Token'] = config('services.internal.token');
    $headers['X-Gateway-Service'] = 'gateway-service';

    return $headers;
}

    private function requestHasBody(Request $request): bool
    {
        return in_array(strtoupper($request->method()), [
            'POST',
            'PUT',
            'PATCH',
            'DELETE',
        ], true) && $request->getContent() !== '';
    }
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Этот контроллер принимает запрос в Gateway:

   /api/parser/health
   /api/analytics/health

2. Затем перенаправляет их во внутренние сервисы:

   parser-service:
   http://parser-service:8000/api/health

   analytics-service:
   http://analytics-service:8000/api/health

3. Gateway не знает бизнес-логику Parser и Analytics.
   Он только проверяет токен и проксирует запрос.

4. Если Parser Service или Analytics Service выключен,
   Gateway должен вернуть 502 с сообщением, что не может подключиться к сервису.
*/