# Eventora REST API Documentation

**Base URL:** `http://localhost:5000/api`  
**Auth Header:** `Authorization: Bearer <JWT_TOKEN>`  
**Content-Type:** `application/json` (except `multipart/form-data` uploads)

---

## 1. Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | API health status check |

## 2. Authentication (`/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new `USER` account (never accepts `ADMIN` role) |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT token |
| `POST` | `/auth/logout` | User/Admin | Logs logout activity |
| `GET` | `/auth/me` | User/Admin | Returns current authenticated user |
| `POST` | `/auth/forgot-password` | Public | Issues a 30-min password reset token |
| `POST` | `/auth/reset-password` | Public | Resets password using valid token |

## 3. Users & Contact (`/users`, `/contact`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/profile` | User/Admin | Get own profile + summary counts |
| `PUT` | `/users/profile` | User/Admin | Update own profile fields |
| `GET` | `/users` | Admin | List users (search, role, isActive, pagination) |
| `GET` | `/users/:id` | Admin | Get user details with registrations & volunteer apps |
| `PATCH` | `/users/:id/status` | Admin | Activate / deactivate a user account |
| `POST` | `/contact` | Public | Submit contact form (persisted & notifies admins) |

## 4. Events & Categories (`/events`, `/categories`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | List active event categories |
| `GET` | `/events/stats` | Public | Aggregate platform statistics for home page |
| `GET` | `/events` | Public / Optional Auth | List events (filters: `search`, `category`, `status` (admin), `featured`, `upcoming`, `dateFrom`, `dateTo`, `page`, `limit`, `sort`) |
| `GET` | `/events/:id` | Public / Optional Auth | Get event details, documents & caller's reg/volunteer state |
| `POST` | `/events` | Admin | Create a new event |
| `PUT` | `/events/:id` | Admin | Update event (protects `totalSeats` from dropping below reserved count) |
| `DELETE` | `/events/:id` | Admin | Delete event and linked records |
| `POST` | `/events/upload-image` | Admin | Upload cover image (`image` field, JPG/PNG/WEBP) |
| `GET` | `/events/images/:filename` | Public | Serve event cover image safely |

## 5. Registrations (`/registrations`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/registrations` | User/Admin | Register for a published event (prevents duplicates & past deadlines) |
| `GET` | `/registrations/my` | User/Admin | List caller's registrations |
| `GET` | `/registrations` | Admin | List all registrations (search, `eventId`, `status`, pagination) |
| `PATCH` | `/registrations/:id/status` | Admin | Update status/participation (atomic seat reserve/release) |
| `DELETE` | `/registrations/:id` | Owner / Admin | User cancels own registration (releases seat) or Admin deletes |

## 6. Volunteer Applications (`/volunteers`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/volunteers/apply` | User/Admin | Submit volunteer application (optional `supportingDocumentId`) |
| `GET` | `/volunteers/my` | User/Admin | List caller's applications |
| `PATCH` | `/volunteers/:id/withdraw` | Owner / Admin | Withdraw application |
| `GET` | `/volunteers` | Admin | List all applications (search, `eventId`, `status`, `preferredRole`) |
| `GET` | `/volunteers/:id` | Owner / Admin | View single application details |
| `PATCH` | `/volunteers/:id/status` | Admin | Approve/reject/update participation & review note |

## 7. Documents (`/documents`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/documents/upload` | User/Admin | Upload validated private document (`file` field) |
| `GET` | `/documents` | User/Admin | List authorized documents |
| `GET` | `/documents/:id/download` | Authorized | Stream download with `nosniff` & attachment header |
| `DELETE` | `/documents/:id` | Owner / Admin | Delete file from disk and MongoDB |

## 8. Notifications (`/notifications`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | User/Admin | List notifications & unread count |
| `PATCH` | `/notifications/:id/read` | Owner | Mark notification as read |
| `PATCH` | `/notifications/read-all` | Owner | Mark all notifications as read |
| `DELETE` | `/notifications/:id` | Owner | Delete notification |

## 9. Attendance (`/attendance`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/attendance` | Admin | Record participant/volunteer attendance |
| `GET` | `/attendance/event/:eventId` | Admin | List attendance records for an event |

## 10. Dashboards (`/dashboard`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/user` | User/Admin | Member dashboard stats, upcoming events, history & alerts |
| `GET` | `/dashboard/admin` | Admin | Admin KPIs, 5 Recharts datasets, recent tables & activity logs |

## 11. Reports (`/reports`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/reports/overview` | Admin | Aggregated summary, breakdowns & event-wise table |
| `GET` | `/reports/events` | Admin | Event-wise participation report |
| `GET` | `/reports/registrations` | Admin | Filtered registrations report |
| `GET` | `/reports/volunteers` | Admin | Filtered volunteers report |
| `GET` | `/reports/export` | Admin | Download CSV (`type=events|registrations|volunteers`) |
| `GET` | `/reports/history` | Admin | Recent generated report metadata |
