import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { updateEmployeeSchema } from '@/validations/user';

// GET /api/users/:id - Get details of a single user
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Role check: Admin can fetch anyone, employee can only fetch their own profile
    if (session.user.role !== 'admin' && session.user.id !== id) {
      return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
    }

    await dbConnect();
    const user = await User.findById(id, '-password');

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    console.error('GET User By ID Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/users/:id - Update user details
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Authorization check: Admin can update anyone, employee can only update themselves
    const isAdmin = session.user.role === 'admin';
    if (!isAdmin && session.user.id !== id) {
      return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
    }

    await dbConnect();
    const body = await req.json();

    // Validate inputs
    const parsed = updateEmployeeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    // Find the user to update
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const { name, email, password, role, avatar } = parsed.data;

    // Check if email is being changed and if it is already taken
    if (email && email.toLowerCase() !== user.email) {
      const emailExists = await User.findOne({ email: email.toLowerCase() });
      if (emailExists) {
        return NextResponse.json({ success: false, error: 'Email already taken' }, { status: 400 });
      }
      user.email = email.toLowerCase();
    }

    // Update basic info
    if (name) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;

    // Update password if provided
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    // Update role (Admins only)
    if (role && isAdmin) {
      user.role = role;
    }

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;

    return NextResponse.json({
      success: true,
      message: 'User updated successfully',
      data: userObj,
    });
  } catch (error: any) {
    console.error('PUT User Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/users/:id - Delete a user (Admin only)
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    // Prevent admin from deleting themselves
    if (session.user.id === id) {
      return NextResponse.json(
        { success: false, error: 'You cannot delete your own admin account.' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Optional: Re-assign or delete tasks assigned to this user.
    // We will leave tasks but perhaps they will be unassigned or we can let them remain.
    // Let's delete this user:
    await User.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error: any) {
    console.error('DELETE User Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
