# Architecture Audit - Hotel Booking Backend

Date: 2026-05-12
Scope: NestJS + TypeORM + PostgreSQL backend (entities, core services)

## 1. Architecture Summary

The current model splits identity between User (authentication) and Guest (customer profile) and then attaches Reservations to Guest while optionally also
attaching User. This creates a dual-identity system with weak referential guarantees, update-in-place behavior for Guest records,
and a polymorphic Review design. The system works for a single-user, single-guest-per-email path but becomes fragile once you introduce email changes,
multiple guests per booking, corporate bookings, or stronger audit requirements. Several entities also allow destructive cascades that would remove
historical records.

## 2. Problems Found (with severity)

### High

1. **Identity split causes silent data corruption across bookings**

- Guest is treated as the canonical customer but is mutable and deduped by email. Updating a
  Guest overwrites historical customer data for all past reservations. This breaks audit history and compliance expectations.
- Evidence: Guest is identified by email with unique constraint and is updated in place.
  See [src/modules/guest/guest.entity.ts](src/modules/guest/guest.entity.ts#L20-L55) and
  [src/modules/guest/guest.service.ts](src/modules/guest/guest.service.ts#L39-L58).

2. **Reservations can be created for any Guest ID (authorization bypass)**

- Reservation creation takes guestId from client input without tying it to the authenticated user.
  A user can create reservations on any guest record if they know or guess the ID.
- Evidence: guestId is client-provided in DTO and used directly. See [src/modules/reservations/dtos/create-reservation.dto.ts]
  (src/modules/reservations/dtos/create-reservation.dto.ts#L6-L20) and [src/modules/reservations/reservation.service.ts]
  (src/modules/reservations/reservation.service.ts#L39-L83).

3. **Optional User relation on Reservation + CASCADE delete destroys history**

- User is optional but deleting a User cascades and deletes Reservations. This is opposite of typical audit requirements where reservations must 
remain intact even if an account is removed.
- Evidence: Reservation->User onDelete CASCADE with nullable. 
See [src/modules/reservations/reservation.entity.ts](src/modules/reservations/reservation.entity.ts#L55-L60).

4. **Reviews are polymorphic with no referential integrity**

- reviewerType + reviewerId is a manual polymorphic reference with no FK guarantees. The DTO uses userId but the entity uses reviewerId and does not encode guest/user relations; the service also queries non-existent relations.
- Evidence: Polymorphic columns in [src/modules/reviews/review.entity.ts](src/modules/reviews/review.entity.ts#L35-L59), DTO uses userId in [src/modules/reviews/dtos/create-review.dto.ts](src/modules/reviews/dtos/create-review.dto.ts#L14-L24), and service uses undefined relations in [src/modules/reviews/review.service.ts](src/modules/reviews/review.service.ts#L16-L31).

5. **Guest-User 1:1 is not enforced**

- Guest has a nullable userId but no unique constraint. This allows multiple Guest rows for a single User, causing ambiguous identity and profile drift.
- Evidence: Guest relation and userId without uniqueness in [src/modules/guest/guest.entity.ts](src/modules/guest/guest.entity.ts#L47-L56).

### Medium

6. **Room availability is modeled twice and can drift**

- Room has a boolean isAvailable while reservations also use date overlap checks. The boolean is never set in booking flow, so it can 
easily fall out of sync with reality.
- Evidence: room isAvailable in [src/modules/rooms/rooms.entity.ts](src/modules/rooms/rooms.entity.ts#L37-L38);
 reservation availability uses overlap check in [src/modules/reservations/reservation.service.ts](src/modules/reservations/reservation.service.ts#L50-L68).

7. **No database-level exclusion constraint for overlapping reservations**

- Only a composite index exists; there is no DB-level constraint to prevent overlapping reservations at the storage layer. 
Concurrency bugs can still occur if multiple transactions race.
- Evidence: indexes only in [src/modules/reservations/reservation.entity.ts](src/modules/reservations/reservation.entity.ts#L18-L19).

8. **Payments are deleted if reservations are deleted**

- Payment history should be immutable for audit and reconciliation. Cascade delete from Reservation will remove payment records.
- Evidence: Reservation relation with onDelete CASCADE in [src/modules/payments/payment.entity.ts](src/modules/payments/payment.entity.ts#L61-L66).

9. **Guest email as unique identity blocks legitimate use cases**

- Unique email on Guest prevents multiple guests sharing an email (family, corporate, travel agency bookings).
 It also forces a one-email-per-person model that does not match real hotel systems.
- Evidence: unique guest email in [src/modules/guest/guest.entity.ts](src/modules/guest/guest.entity.ts#L23-L25).

### Low

10. **Reservations depend on Guest only, but userId is unused in creation flow**

- The Reservation entity has userId but createReservation never sets it, so the User relation is effectively dead in most flows.
- Evidence: Reservation uses guestId in creation flow [src/modules/reservations/reservation.service.ts](src/modules/reservations/reservation.service.ts#L39-L83), and user relation is optional in [src/modules/reservations/reservation.entity.ts](src/modules/reservations/reservation.entity.ts#L55-L60).

11. **Room price is stored as string**

- Room price is stored as string while totalPrice is number, causing numeric parsing and rounding inconsistencies.
- Evidence: room price type in [src/modules/rooms/rooms.entity.ts](src/modules/rooms/rooms.entity.ts#L28-L30).

## 3. Entity-by-Entity Review

### User

- Strong for authentication but not linked to guest profile lifecycle. Changes (email, name) do not cascade to Guest, causing identity splits.
- Recommendation: Make User strictly an auth/account layer. Keep userId in GuestProfile as a stable optional link.

### Guest

- Currently a mutable profile identified by unique email. This is risky for historical bookings.
- Recommendation: Split GuestProfile (mutable) from GuestSnapshot (immutable record captured at reservation time). Consider removing unique constraint on Guest email or enforcing uniqueness only on User.

### Reservation

- Correctly stores booking dates and totalPrice, but it depends on mutable Guest data and has a soft dual identity (User + Guest).
- Recommendation: Store guestSnapshotId on Reservation. Keep userId optional, but never cascade delete reservations when a user is deleted.

### Review

- Polymorphic reviewerType/reviewerId without integrity is fragile. There is no enforced link to Guest or User, and service code assumes relations that do not exist.
- Recommendation: Either (A) Review -> Reservation (required) and derive reviewer from reservation.guestSnapshotId, or (B) Review -> GuestProfile (FK) and optional Review -> User (FK). Avoid polymorphic IDs.

### Payment

- Payment should be append-only with strict audit. Cascade delete via reservation is unsafe.
- Recommendation: onDelete RESTRICT or SET NULL for reservation, and keep payment records immutable.

### Room / Hotel

- Core structure is reasonable, but availability should be derived from reservations, not stored as a boolean.
- Recommendation: remove isAvailable or maintain it via background job with strong guarantees; add exclusion constraint for overlapping reservations.

## 4. Relationship Diagram Explanation (text-based)

Current (simplified):

- User (optional) -> Guest (optional 1:1)
- Guest (required) -> Reservation (1:M)
- Reservation (optional) -> User (M:1)
- Review -> Reservation (M:1) and (reviewerType, reviewerId) pseudo-link to User or Guest
- Payment -> Reservation (M:1)

Problems in the current diagram:

- The identity line is split (User vs Guest) without a canonical owner.
- Reviews are not connected to a stable FK, so integrity is not enforced.
- Cascades allow deletion of reservations and payments when a user is removed.

## 5. Recommended Final Architecture

### Identity and Profile

- **Account/User**: authentication, login, permissions, email verification.
- **GuestProfile**: mutable customer profile, linked to User by optional FK (unique).
- **GuestSnapshot**: immutable snapshot stored at reservation time (name, email, phone, nationality, passport, address).

### Reservation

- Reservation has guestSnapshotId (required), roomId (required), userId (optional), bookerProfileId (optional).
- Enforce overlap prevention with Postgres exclusion constraint on (roomId, daterange(checkIn, checkOut)).

### Review

- Review references Reservation (required). Optionally add reviewerUserId if you need account-level attribution. Otherwise derive reviewer info from GuestSnapshot.
- Remove reviewerType/reviewerId polymorphism.

### Payment

- Payment references Reservation with onDelete RESTRICT. Keep payment records immutable; refunds are separate records or status transitions.

### Multi-guest support (optional but realistic)

- ReservationGuests table to track multiple occupants with per-occupant details.

## 6. Migration Strategy (if redesign is needed)

1. **Add new tables/columns (no breaking changes)**
   - Add guestSnapshot table.
   - Add guestSnapshotId to reservations (nullable initially).
   - Add reviewerUserId or reviewerGuestSnapshotId to reviews (nullable initially).

2. **Backfill snapshot data**
   - For each reservation, create GuestSnapshot from current Guest data and set guestSnapshotId.

3. **Dual-write period**
   - On reservation create, write GuestSnapshot and reference it.
   - Keep existing guestId for compatibility while you update services.

4. **Cut-over and enforce constraints**
   - Make guestSnapshotId required and remove guestId dependency.
   - Remove reviewerType/reviewerId and replace with FK-based design.
   - Change onDelete rules for Reservation/User and Payment/Reservation.

5. **Clean up**
   - Remove unique constraint on Guest.email if you allow multiple guests per email.
   - Add unique constraint on Guest.userId if you keep 1:1 relationship.
   - Add exclusion constraint to prevent overlapping bookings at DB level.

---

If you want, I can draft the exact TypeORM migrations and refactor steps next.
