import { NextResponse } from 'next/server';
import db from '@/lib/db';
import type { NewTodo } from '@/lib/db/schema';

// GET /api/todos - List all todos
export async function GET() {
  try {
    const todos = await db
      .selectFrom('todos')
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();

    return NextResponse.json(todos);
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todos' },
      { status: 500 }
    );
  }
}

// POST /api/todos - Create a new todo
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title } = body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return NextResponse.json(
        { error: 'Title is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    const newTodo: NewTodo = {
      title: title.trim(),
      completed: false,
    };

    const result = await db
      .insertInto('todos')
      .values(newTodo)
      .executeTakeFirst();

    // Fetch the created todo
    const createdTodo = await db
      .selectFrom('todos')
      .selectAll()
      .where('id', '=', Number(result.insertId))
      .executeTakeFirst();

    return NextResponse.json(createdTodo, { status: 201 });
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json(
      { error: 'Failed to create todo' },
      { status: 500 }
    );
  }
}
