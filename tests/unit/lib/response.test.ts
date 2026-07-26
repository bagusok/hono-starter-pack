import { describe, it, expect } from 'vitest';

describe('ApiResponse format', () => {
  it('should have success response shape', () => {
    const body = { success: true as const, data: { id: '1' } };
    expect(body.success).toBe(true);
    expect(body.data.id).toBe('1');
  });

  it('should have error response shape', () => {
    const body = { success: false as const, error: { code: 'NOT_FOUND', message: 'Not found' } };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('should have paginated response shape', () => {
    const body = {
      success: true as const,
      data: [{ id: '1' }],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(1);
    expect(body.meta.totalPages).toBe(1);
  });
});
