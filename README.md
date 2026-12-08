# Faculty Item Share

Create a Faculty Item Lending System (Sistem Peminjaman Barang Fakultas). The core concept is a hybrid system where students still get physical disposition letters signed manually by faculty officials, but they must upload a photo/scan of that letter to the website to reserve and verify the items.

The application needs 2 distinct user perspectives: Student (Borrower) and Admin (Sarpras/Logistik).

Color Scheme:

- Primarily use a clean White background.

- Use Orange as the accent color for call-to-action buttons (like "Pinjam" and "Approve"), active navigation links, and highlights.

- Use Black (or dark gray) for main text, headings, and outlines/borders to ensure strong contrast and a professional look.

Please build the application with the following pages and features:

1. Navigation & Authentication:

- A clean, professional top navigation bar with a faculty logo placeholder.

- A simulated login toggle or dropdown to switch between "Student View" and "Admin View" easily for testing purposes.

2. Student View:

- Catalog Dashboard: Display available items (e.g., Projector, Sound System, Wireless Mic, Laptop) using clean cards. Each card must show: Item Name, Image Placeholder, Total Stock, and Current Status (e.g., "Available" or "Fully Booked"). The "Pinjam" button should be Orange.

- Booking Form: When a student clicks "Pinjam", open a form containing fields: Full Name, Student ID (NIM), Major, Purpose of Booking, Start Date, End Date, and an File Upload field specifically labeled "Upload Foto/Scan Surat Disposisi Manual". The submit button should be Orange.

- My Bookings Page: A table displaying the user's rental history with status badges: "Pending Verification", "Approved (Ready to Pick Up)", "Active (Item with User)", "Rejected", and "Returned". Colors for badges should be distinctive (e.g., green for Approved, red for Rejected, orange for Pending).

3. Admin View (Sarpras Dashboard):

- Request Verification Table: A list of incoming student bookings. Admin can click a row to view the booking details and see the uploaded disposition letter file. Admin should have two action buttons: "Approve" (with a confirmation modal, using an Orange button) and "Reject" (with a text field to input the reason).

- Inventory Management: A simple CRUD table for Admin to add new items, update total stock, or manually change an item's condition status (e.g., change status to "Broken/Maintenance").

- Handover Actions: Buttons for admin to manually trigger "Check-out" (when the student physically picks up the item) and "Check-in" (when the student returns the item, which automatically replenishes the available stock).

Design Requirements:

- Use a modern, clean, UI with the requested orange, white, and black professional color scheme suitable for a university environment.

- Use Tailwind CSS and Lucide icons.

- Ensure the data is reactive using mock state, so changing a booking status in the Admin View updates the status in the Student View and reflects on the item's available stock.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://faculty-loan-hub.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2d1cd324-faaa-458e-a40d-24705e753bb9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
