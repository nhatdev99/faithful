#!/bin/bash
# Batch replace NextAuth with Supabase Auth

# Replace all files importing from "@/auth" for auth
find . -name "*.ts" -type f -exec sed -i 's/import { auth } from "@\/auth";/import { getCurrentUser } from "@\/lib\/auth";/g' {} \;

# Replace session.user.id pattern
find . -name "*.ts" -type f -exec sed -i 's/session\.user\.id/user.id/g' {} \;

# Replace session?.user?.id pattern  
find . -name "*.ts" -type f -exec sed -i 's/session?\.\user?\.\id/user.id/g' {} \;

# Replace await auth() calls
find . -name "*.ts" -type f -exec sed -i 's/const session = await auth();/const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });/g' {} \;