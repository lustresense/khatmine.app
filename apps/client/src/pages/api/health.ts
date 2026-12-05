import { query } from '../../db/pool';

export const prerender = false;

export async function GET() {
  try {
    await query('SELECT 1');
    return Response.json({
      status: 'ok',
      service: 'khatmine-nextjs-api',
      version: '3.0.0',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return Response.json(
      {
        status: 'error',
        service: 'khatmine-nextjs-api',
        version: '3.0.0',
        database: 'unavailable',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
