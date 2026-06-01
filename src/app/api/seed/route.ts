import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Task from '@/models/Task';

export async function POST() {
  try {
    await dbConnect();

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=EF4444&color=fff&bold=true',
    });

    // Create Employee Users
    const employee1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      role: 'employee',
      avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=3B82F6&color=fff&bold=true',
    });

    const employee2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: hashedPassword,
      role: 'employee',
      avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=10B981&color=fff&bold=true',
    });

    const employee3 = await User.create({
      name: 'Robert Johnson',
      email: 'robert@example.com',
      password: hashedPassword,
      role: 'employee',
      avatar: 'https://ui-avatars.com/api/?name=Robert+Johnson&background=F59E0B&color=fff&bold=true',
    });

    // Create Tasks
    const tasks = [
      {
        title: 'Design Database Schema',
        description: 'Design the Mongoose schemas and relationships for users, tasks and categories.',
        assignedTo: employee1._id,
        status: 'completed',
        priority: 'high',
        progress: 100,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2), // 2 days from now
        createdBy: admin._id,
      },
      {
        title: 'Implement Authentication & JWT',
        description: 'Set up Auth.js (NextAuth) credentials provider with role-based JWT sessions.',
        assignedTo: employee1._id,
        status: 'in-progress',
        priority: 'high',
        progress: 60,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4), // 4 days from now
        createdBy: admin._id,
      },
      {
        title: 'Build UI Component Library',
        description: 'Create responsive reusable components for Sidebar, Cards, Headers, and Inputs.',
        assignedTo: employee2._id,
        status: 'in-progress',
        priority: 'medium',
        progress: 40,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days from now
        createdBy: admin._id,
      },
      {
        title: 'Write REST API Documentation',
        description: 'Document all available REST API endpoints for user management and task tracking.',
        assignedTo: employee3._id,
        status: 'pending',
        priority: 'low',
        progress: 0,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10), // 10 days from now
        createdBy: admin._id,
      },
      {
        title: 'Deploy to Production Server',
        description: 'Set up deployment pipeline and deploy the application to Vercel/Render.',
        assignedTo: employee2._id,
        status: 'pending',
        priority: 'high',
        progress: 0,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 12), // 12 days from now
        createdBy: admin._id,
      },
    ];

    await Task.insertMany(tasks);

    return NextResponse.json({
      success: true,
      message: 'Database cleared and seeded successfully with demo users and tasks.',
      data: {
        admin: { email: admin.email, password: 'password123' },
        employees: [
          { email: employee1.email, password: 'password123' },
          { email: employee2.email, password: 'password123' },
          { email: employee3.email, password: 'password123' },
        ],
      },
    });
  } catch (error: any) {
    console.error('Seed API Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
