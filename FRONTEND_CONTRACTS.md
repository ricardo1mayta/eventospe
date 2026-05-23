# Frontend Contracts

Base URL local: `https://beta.sismas.pe`

## Autenticacion

- Header requerido en endpoints privados: `Authorization: Bearer <accessToken>`
- Endpoints publicos:
  - `POST /auth/login`
  - `POST /auth/register`
  - `POST /auth/refresh`
  - `POST /auth/email/send-code`
  - `POST /auth/email/verify-code`
  - `GET /events`
  - `GET /events/{id}`
  - `GET /artists`
  - `GET /partners`
  - `GET /img/**`
- Roles disponibles: `customer`, `organizer`, `admin`

## Errores

Error general:

```json
{
  "message": "Solicitud invalida",
  "code": "VALIDATION_ERROR",
  "details": {
    "fieldName": ["mensaje"]
  }
}
```

Error de validacion de ticket:

```json
{
  "message": "Ticket ya usado",
  "code": "TICKET_ALREADY_USED",
  "ticket": {
    "id": "tk_1"
  }
}
```

## Enums

```ts
type UserRole = "customer" | "organizer" | "admin";
type PaymentMethod = "card" | "yape" | "paypal";
type EventCategory =
  | "Concierto"
  | "Festival"
  | "Teatro"
  | "Deportes"
  | "Experiencia";
type EventStatus = "draft" | "published" | "sold-out" | "cancelled";
type PartnerCategory = "Organizador" | "Productora" | "Promotor" | "Aliado";
type TicketAccessType = "regular" | "vip" | "courtesy";
type TicketStatus = "issued" | "used" | "cancelled";
type OrderStatus = "pending" | "paid" | "failed" | "cancelled";
type TicketDownloadFormat = "pdf" | "png";
type CourtesyEmailStatus = "pending" | "sent" | "failed";
```

## Tipos base

```ts
type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

type AuthUserDto = {
  id: string;
  name: string;
  dni: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
};

type AuthResponseDto = {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
};

type TicketTypeDto = {
  id: string;
  name: string;
  accessType: TicketAccessType;
  price: number;
  stock: number;
  sold: number;
};

type EventDto = {
  id: string;
  ownerId: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  date: string;
  location: string;
  venue: string;
  image: string;
  carouselImage: string | null;
  showInCarousel: boolean;
  excerpt: string;
  description: string;
  capacity: number;
  basePrice: number;
  featured: boolean;
  tags: string[];
  ticketTypes: TicketTypeDto[];
  createdAt: string;
  updatedAt: string;
};

type OrderItemDto = {
  eventId: string;
  eventTitle: string;
  ticketTypeId: string;
  ticketTypeName: string;
  accessType: TicketAccessType;
  unitPrice: number;
  quantity: number;
  subtotal: number;
};

type OrderDto = {
  id: string;
  buyerId: string;
  paymentMethod: string;
  status: OrderStatus;
  subtotal: number;
  serviceFee: number;
  total: number;
  createdAt: string;
  items: OrderItemDto[];
};

type IssuedTicketDto = {
  id: string;
  orderId: string;
  orderItemId: string;
  eventId: string;
  eventTitle: string;
  ticketTypeId: string;
  ticketTypeName: string;
  accessType: TicketAccessType;
  code: string;
  status: TicketStatus;
  issuedAt: string;
  downloadUrl: string;
};

type CourtesyTicketDto = {
  id: string;
  eventId: string;
  eventTitle: string;
  venue: string;
  location: string;
  ticketTypeId: string;
  ticketTypeName: string;
  accessType: TicketAccessType;
  code: string;
  courtesySequence: number | null;
  status: TicketStatus;
  issuedAt: string;
  downloadUrl: string;
};
```

## Auth

### `POST /auth/login`

Request

```json
{
  "email": "user@mail.com",
  "password": "secret"
}
```

Response `200`: `AuthResponseDto`

Errores frecuentes:

- `401 INVALID_CREDENTIALS`
- `403 EMAIL_NOT_VERIFIED`

### `POST /auth/register`

Request

```json
{
  "name": "Nombre",
  "dni": "12345678",
  "email": "user@mail.com",
  "password": "secret",
  "role": "customer"
}
```

Response `200`

```json
{
  "message": "Codigo enviado al correo",
  "verificationId": "verif_xxx",
  "email": "user@mail.com"
}
```

Errores frecuentes:

- `422 INVALID_ROLE`
- `409 EMAIL_ALREADY_EXISTS`
- `409 DNI_ALREADY_EXISTS`
- `409 IDENTITY_ALREADY_EXISTS`

### `POST /auth/email/send-code`

Request

```json
{
  "email": "user@mail.com"
}
```

Response `200`

```json
{
  "message": "Codigo reenviado",
  "verificationId": "verif_xxx"
}
```

Errores frecuentes:

- `404 EMAIL_NOT_FOUND`
- `409 EMAIL_ALREADY_VERIFIED`
- `429 VERIFICATION_CODE_COOLDOWN`

### `POST /auth/email/verify-code`

Request

```json
{
  "verificationId": "verif_xxx",
  "code": "123456"
}
```

Response `200`: `AuthResponseDto`

Error frecuente:

- `400 INVALID_OR_EXPIRED_CODE`

### `POST /auth/refresh`

Request

```json
{
  "refreshToken": "jwt"
}
```

Response `200`: `AuthResponseDto`

Errores frecuentes:

- `401 INVALID_REFRESH_TOKEN`
- `403 EMAIL_NOT_VERIFIED`

### `GET /auth/me`

Response `200`: `AuthUserDto`

Error frecuente:

- `401 UNAUTHENTICATED`

## Eventos

### `GET /events`

Query params opcionales:

- `category: EventCategory`
- `date: string`
- `maxPrice: number`
- `search: string`
- `page: number` default `1`
- `pageSize: number` default `10`

Response `200`: `PaginatedResponse<EventDto>`

### `GET /events/{id}`

Response `200`: `EventDto`

### `GET /organizer/events`

Response `200`: `EventDto[]`

Rol: `organizer | admin`

### `POST /organizer/events`

Request

```ts
type UpsertEventRequest = {
  title: string;
  category: EventCategory;
  status: EventStatus;
  date: string;
  location: string;
  venue: string;
  image: string;
  carouselImage?: string | null;
  showInCarousel: boolean;
  excerpt: string;
  description: string;
  capacity: number;
  tags?: string[];
  ticketTypes: {
    name: string;
    accessType: TicketAccessType;
    price: number;
    stock: number;
  }[];
};
```

Response `200`: `EventDto`

Errores frecuentes:

- `400 INVALID_EVENT_DATE`
- `403 FORBIDDEN`

### `GET /organizer/events/{id}`

Response `200`: `EventDto`

Rol: `organizer | admin`, solo dueño o admin.

### `PUT /organizer/events/{id}`

Request: `UpsertEventRequest`

Response `200`: `EventDto`

### `PATCH /organizer/events/{id}/status`

Request

```json
{
  "status": "published"
}
```

Response `200`: `EventDto`

### `DELETE /organizer/events/{id}`

Response `200` sin body.

## Artists

### `GET /artists`

Response `200`

```ts
type ArtistResponse = {
  id: string;
  name: string;
  genre: string;
  city: string;
  claim: string;
  instagram: string | null;
  image: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}[];
```

### `POST /artists`

Rol: `organizer | admin`

Request

```json
{
  "name": "Artista",
  "genre": "Rock",
  "city": "Lima",
  "claim": "Descripcion corta",
  "instagram": "@artista",
  "image": "/img/artistas/x.png",
  "featured": true
}
```

Response `200`: objeto `ArtistResponse`

## Partners

### `GET /partners`

Response `200`

```ts
type PartnerResponse = {
  id: string;
  name: string;
  category: PartnerCategory;
  logo: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}[];
```

### `POST /partners`

Rol: `organizer | admin`

Request

```json
{
  "name": "Marca",
  "category": "Aliado",
  "logo": "/img/partners/logo.png",
  "featured": true
}
```

Response `200`: objeto `PartnerResponse`

## Checkout y ordenes

### `POST /checkout`

Rol: `customer | admin`

Request

```json
{
  "items": [
    {
      "eventId": "evt_1",
      "ticketTypeId": "tt_1",
      "quantity": 2
    }
  ],
  "paymentMethod": "card"
}
```

Response `200`: `OrderDto`

Errores frecuentes:

- `404 EVENT_NOT_FOUND`
- `404 TICKET_TYPE_NOT_FOUND`
- `422 INSUFFICIENT_STOCK`

### `GET /my/orders`

Rol: `customer | admin`

Response `200`: `OrderDto[]`

### `GET /my/orders/{id}`

Response `200`: `OrderDto`

Errores frecuentes:

- `404 ORDER_NOT_FOUND`
- `403 FORBIDDEN`

### `GET /my/orders/{id}/tickets`

Response `200`: `IssuedTicketDto[]`

Nota: `downloadUrl` llega relativo, por ejemplo `/my/orders/{orderId}/tickets/{ticketId}/download`.

### `GET /my/orders/{orderId}/tickets/{ticketId}/download?format=pdf|png`

Response binaria:

- `application/pdf`
- `image/png`

## Ventas organizador

### `GET /organizer/events/{id}/sales-summary`

Response `200`

```ts
type SalesSummaryDto = {
  eventId: string;
  soldTickets: number;
  availableTickets: number;
  grossRevenue: number;
  platformFee: number;
  netRevenue: number;
  orderCount: number;
  conversionRate: number | null;
};
```

### `GET /organizer/events/{id}/orders`

Response `200`

```ts
type SalesOrderDto = {
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  paymentMethod: string;
  total: number;
  createdAt: string;
  items: OrderItemDto[];
}[];
```

### `GET /organizer/dashboard/summary`

Response `200`: `SalesSummaryDto`

## Tickets y validacion

### `POST /tickets/preview`

Rol: `organizer | admin`

Request

```json
{
  "code": "CORT-XXX"
}
```

Response `200`

```ts
type TicketPreviewResponse = {
  valid: boolean;
  ticket: {
    eventTitle: string;
    ticketTypeName: string;
    accessType: TicketAccessType;
    status: TicketStatus;
    buyerName: string | null;
  } | null;
};
```

### `POST /tickets/validate`

Rol: `organizer | admin`

Request

```json
{
  "code": "CORT-XXX"
}
```

Response `200`

```ts
type TicketValidationResponse = {
  valid: boolean;
  action: string;
  ticket: {
    id: string;
    orderId: string | null;
    eventId: string;
    eventTitle: string;
    ticketTypeId: string;
    ticketTypeName: string;
    accessType: TicketAccessType;
    code: string;
    status: TicketStatus;
    issuedAt: string;
    usedAt: string | null;
    buyerName: string | null;
    buyerDni: string | null;
    venue: string;
    location: string;
  };
};
```

Errores especiales:

- `404 TICKET_NOT_FOUND`
- `403 FORBIDDEN`
- `410 TICKET_CANCELLED`
- `409 TICKET_ALREADY_USED`

Estos errores vienen con body `TicketValidationErrorResponse`, no con `ApiErrorResponse`.

## Cortesias

### `POST /organizer/events/{eventId}/courtesy-tickets`

Rol: `organizer | admin`

Request

```json
{
  "quantity": 10
}
```

Response `201`

```ts
type CreateCourtesyTicketsResponse = {
  message: string;
  eventId: string;
  eventTitle: string;
  generated: number;
  tickets: CourtesyTicketDto[];
};
```

### `POST /organizer/events/{eventId}/courtesy-ticket-batches`

Rol: `organizer | admin`

Request

```json
{
  "quantity": 10
}
```

Response `201`

```ts
type CourtesyTicketBatchResponse = {
  message: string;
  batchId: string;
  eventId: string;
  eventTitle: string;
  generated: number;
  tickets: CourtesyTicketDto[];
};
```

### `GET /organizer/courtesy-tickets`

Response `200`: `CourtesyTicketDto[]`

### `GET /organizer/courtesy-tickets/{ticketId}/download?format=pdf|png`

Response binaria:

- `application/pdf`
- `image/png`

### `POST /organizer/courtesy-tickets/download-zip`

Request

```json
{
  "ticketIds": ["ctk_1", "ctk_2"]
}
```

Response binaria:

- `application/zip`

### `POST /organizer/courtesy-ticket-batches/{batchId}/resend`

Response `200`

```json
{
  "message": "Lote de cortesia reencolado para envio",
  "batchId": "cbt_xxx",
  "dispatchStatus": "queued",
  "queuedTickets": 10
}
```

Errores frecuentes:

- `404 COURTESY_BATCH_NOT_FOUND`
- `409 INSUFFICIENT_COURTESY_STOCK`
- `400 EMPTY_TICKET_IDS`
- `503 MAIL_DISABLED`
- `502 MAIL_SEND_FAILED`

## Uploads

### `POST /upload-image`

Rol: `organizer | admin`

Content-Type: `multipart/form-data`

Campos:

- `file`: archivo requerido
- `folder`: opcional, default `eventos`

Response `200`

```json
{
  "message": "Archivo subido correctamente",
  "imageUrl": "img/eventos/archivo.png",
  "imagePath": "img/eventos/archivo.png",
  "ruta_destino": "img/eventos/archivo.png"
}
```

Nota: si `app.upload.public-base-url` no esta configurado, `imageUrl` llega relativa.

## Admin

### `GET /admin/events`

Rol: `admin`

Response `200`: `EventDto[]`

### `GET /admin/orders`

Rol: `admin`

Response `200`: `OrderDto[]`

### `GET /admin/users`

Rol: `admin`

Response `200`

```ts
type UserAdminDto = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}[];
```

### `GET /admin/reports/summary`

Rol: `admin`

Response `200`

```json
{
  "totalUsers": 0,
  "totalEvents": 0,
  "totalOrders": 0,
  "grossRevenue": 0
}
```

## Notas de implementacion frontend

- Todas las fechas salen como `string` en formato ISO-8601 con offset cuando vienen de `OffsetDateTime`.
- `paymentMethod` en `OrderDto` y `SalesOrderDto` llega como `string`, aunque en request se envia como enum.
- Las descargas de tickets y ZIP no devuelven JSON, devuelven bytes con `Content-Disposition`.
- Las URLs de `downloadUrl` y algunas de imagen pueden venir relativas; el frontend debe resolverlas contra el host API actual.
