# Windows screen reader listening pass

Use the local demo (`npm run dev:demo`) with Narrator or another Windows screen reader. Keep the browser near 375px wide. Use the keyboard throughout and listen after each action.

1. **Administrator:** Sign in as `admin@aivera.local`, open **Users** from the main menu, then open the Security Tester row. Confirm the page and sheet titles, Email, Role, Account status, project choices, and Save user are announced in a logical order. Close the sheet.
2. **Security Tester:** Sign in as `assessor@aivera.local` and run a practice scan. On the result, confirm the result status and coverage counts are spoken. Activate **Review next finding** and confirm the finding title, **Back to scan**, and verification choices are announced. Confirm one practice finding and create a fix task assigned to the Website Owner.
3. **Website Owner:** Sign in as `developer@aivera.local`, open **My fixes**, then the new task. Confirm the task title, **Back to FND-…**, current status, and **Start work** are announced. Start work and listen for the updated **In Progress** status while the sheet remains open. Open **Reports** and confirm its heading and contextual return link.

For each role, check that Tab order follows the visible order, focus stays visible, controls have useful names, and the screen reader announces status changes without moving focus unexpectedly. Record the screen, control, and exact spoken wording for any failure.
