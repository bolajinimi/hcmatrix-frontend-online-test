# Answers (keep concise)

## Q1 — Frontend structure (5–10 mins)
How would you structure a large React SaaS frontend (features/shared/api/permissions)?
- Organize by feature: src/features/components,hooks,api,types,styles.
- Shared libs: src/shared/ui,api,utils,auth,permissions,types.
- Central services: QueryClient in src/queryClient.ts, api client wrappers in src/api/, auth & PermissionsProvider in src/context/.
- Components receive props; business logic in hooks/services.

## Q2 — Multi-tenant handling (5–10 mins)
How would you isolate cached data per tenant and prevent cross-tenant leaks?
- Namespace all cache keys with tenantId/companyId e.g. ['employees', tenantId, companyId, ...].
- Avoid long cacheTime for tenant-sensitive data, clear sensitive caches on sign-out or switch.
- Ensure API calls include tenant in headers/params server-side enforcement.

## Q3 — Performance (5–10 mins)
What are common causes of slow tables/lists and what fixes would you apply?
- Large DOM or display of many data all at once - use pagination or virtualization 
- Expensive computations in render - memoize with useMem or useCallback, move work outside render
- Re-renders from context changes - use limit provider scope or split contexts.
- Frequent network refetches - use react-query staleTime or cacheTime with retry
## Q4 — Debugging & judgment (10–15 mins)
For each issue, identify likely cause + fix:
1) API calls firing multiple times unnecessarily
  - Likely causes: unstable or malformed query keys, missing enabled flag
   - Fix: use stable descriptive keys include tenant/filters, enable: Boolean, set staleTime or refetch options, memoize callers.
2) UI freezing when filters are applied
   - Likely causes: client-side filtering of large arrays on every keystroke,
   - Fix: debounce filter input, move filtering to server or web worker, add virtualization or pagination.
3) stale data after company switch
   - Likely causes: query keys not scoped by tenant or failure to invalidate cache on switch.
 - Fix: include tenant in keys; on switch remove or invalidate tenant-specific queries queryClient.invalidateQueries or queryClient.removeQueries.
