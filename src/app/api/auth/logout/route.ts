import { NextResponse } from 'next/server';

export async function POST() {
  // Direct REST API logout response. NextAuth handles frontend cookie clearing,
  // this route provides a standard JSON response for external callers.
  return NextResponse.json({
    success: true,
    message: 'Logged out successfully',
  });
}
