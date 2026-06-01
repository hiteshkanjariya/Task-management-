import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Task from '@/models/Task';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { editTaskSchema } from '@/validations/task';

// GET /api/tasks/:id - View details of a single task
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const task = await Task.findById(id)
      .populate('assignedTo', 'name email avatar role')
      .populate('createdBy', 'name email avatar role');

    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    // Authorization check: Employees can only view their own assigned tasks
    if (
      session.user.role === 'employee' &&
      task.assignedTo._id.toString() !== session.user.id
    ) {
      return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error: any) {
    console.error('GET Task By ID Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/tasks/:id - Update task fields (Admin has full edit, Employee can edit status/progress only)
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    const body = await req.json();

    // Check permissions
    if (session.user.role === 'employee') {
      // Employees can only update their own assigned tasks
      if (task.assignedTo.toString() !== session.user.id) {
        return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
      }

      // Restrict inputs to only status and progress
      const { status, progress } = body;
      if (status !== undefined) {
        if (!['pending', 'in-progress', 'completed'].includes(status)) {
          return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
        }
        task.status = status;
        // Auto set progress to 100 if status is completed, or set progress to 0 if pending
        if (status === 'completed') task.progress = 100;
        if (status === 'pending') task.progress = 0;
      }

      if (progress !== undefined) {
        const progNum = Number(progress);
        if (isNaN(progNum) || progNum < 0 || progNum > 100) {
          return NextResponse.json(
            { success: false, error: 'Progress must be a number between 0 and 100' },
            { status: 400 }
          );
        }
        task.progress = progNum;
        // Auto set status based on progress
        if (progNum === 100) {
          task.status = 'completed';
        } else if (progNum > 0 && task.status === 'pending') {
          task.status = 'in-progress';
        } else if (progNum === 0 && task.status === 'in-progress') {
          task.status = 'pending';
        }
      }
    } else {
      // Admin - Full Edit capability
      const parsed = editTaskSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0].message },
          { status: 400 }
        );
      }

      const { title, description, assignedTo, priority, status, progress, dueDate } = parsed.data;

      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignedTo !== undefined) task.assignedTo = assignedTo;
      if (priority !== undefined) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = new Date(dueDate);
      
      if (progress !== undefined) {
        task.progress = progress;
        if (progress === 100) task.status = 'completed';
      }
      
      if (status !== undefined) {
        task.status = status;
        if (status === 'completed') task.progress = 100;
        if (status === 'pending') task.progress = 0;
      }
    }

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar role')
      .populate('createdBy', 'name email avatar role');

    return NextResponse.json({
      success: true,
      message: 'Task updated successfully',
      data: populatedTask,
    });
  } catch (error: any) {
    console.error('PUT Task Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/:id - Delete a task (Admin only)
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

    await dbConnect();

    // Check if task exists
    const task = await Task.findById(id);
    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    await Task.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error: any) {
    console.error('DELETE Task Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
