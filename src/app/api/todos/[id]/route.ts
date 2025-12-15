import { NextResponse } from 'next/server';
import db from '@/lib/db';
import type { TodoUpdate } from '@/lib/db/schema';

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PATCH /api/todos/[id] - Update a todo (toggle completion)
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const todoId = parseInt(id, 10);

    if (isNaN(todoId)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { completed } = body;

    if (typeof completed !== 'boolean') {
      return NextResponse.json(
        { error: 'Completed must be a boolean' },
        { status: 400 }
      );
    }

    const update: TodoUpdate = {
      completed,
    };

    await db
      .updateTable('todos')
      .set(update)
      .where('id', '=', todoId)
      .execute();

    // Fetch the updated todo
    const updatedTodo = await db
      .selectFrom('todos')
      .selectAll()
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (!updatedTodo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedTodo);
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json(
      { error: 'Failed to update todo' },
      { status: 500 }
    );
  }
}

// DELETE /api/todos/[id] - Delete a todo
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const todoId = parseInt(id, 10);

    if (isNaN(todoId)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    const result = await db
      .deleteFrom('todos')
      .where('id', '=', todoId)
      .executeTakeFirst();

    if (result.numDeletedRows === 0n) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, id: todoId });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json(
      { error: 'Failed to delete todo' },
      { status: 500 }
    );
  }
}
