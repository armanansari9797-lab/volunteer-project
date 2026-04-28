# Security Specification: UnityGrid

## 1. Data Invariants
- A `NeedReport` cannot exist without a `fieldWorkerId` matching the creator's UID.
- A `Task` cannot exist without a reference to a valid `NeedReport` and `volunteerId` matching the volunteer's UID.
- Users cannot change their own `role` after creation.
- Only Admins can see all `UserProfile` documents (PII is isolated).
- Priority scores are system-calculated (though MVP allows client-side for now, in a hardened app it would be server-side).

## 2. The "Dirty Dozen" Payloads (Deny Expected)

1. **Role Escalation**: Volunteer tries to change their role to 'admin' in `users/{userId}`.
2. **Identity Spoofing**: Field worker tries to submit a report with `fieldWorkerId` of another user.
3. **Ghost Report**: User tries to create a task for a report that doesn't exist.
4. **Unauthorized Update**: Volunteer tries to update the `priorityScore` of a report.
5. **PII Leak**: Volunteer tries to list all documents in `/users/`.
6. **Shadow Field**: Adding `isVerified: true` to a report.
7. **Negative Population**: Submitting a report with `population: -100`.
8. **Invalid ID Poisoning**: Using a 1MB string as a report ID.
9. **Tampering**: Changing `createdAt` timestamp during an update.
10. **State Shortcutting**: Transitioning a report status from 'pending' directly to 'completed' without an assignment.
11. **Orphaned Task**: Deleting a report while tasks are still active.
12. **Metadata Injection**: Injecting `systemClaims: { admin: true }` into user profile.

## 3. Test Runner (Draft)
A `firestore.rules.test.ts` will verify these denials.
