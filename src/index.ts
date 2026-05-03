import { readFile, writeFile, mkdir } from 'node:fs/promises';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RawEmployee {
  id: string;
  name: string;
  department_id: string;
  salary: string;
  hire_date: string;
}

interface Department {
  id: number;
  name: string;
  manager: string;
}

// ─── Task 1 ───────────────────────────────────────────────────────────────────
// Create a class called Employee.
//
// Constructor: accepts a RawEmployee and parses its fields into proper types.
//
// Typed properties:
//   id          → number
//   name        → string
//   departmentId→ number
//   salary      → number
//   hireDate    → Date
//
// Getter:
//   yearsEmployed → number
//     How many years the employee has worked here (relative to today),
//     rounded to 1 decimal place. Use 365.25 days/year.


// ─── Task 2 ───────────────────────────────────────────────────────────────────
// Implement:
//   function parseCSV(content: string): RawEmployee[]
//
// Rules:
//   - The first row is the header.
//   - Remaining rows each map to one RawEmployee object using the header names
//     as keys. Trim any extra whitespace from keys and values.
//   - Ignore completely empty lines.


// ─── Task 3 ───────────────────────────────────────────────────────────────────
// Implement:
//   async function loadEmployees(): Promise<Employee[]>
//
// Rules:
//   - Read the file at path: 'data/employees.csv'
//   - Parse it with parseCSV and return an array of Employee instances.
//   - If the file is missing (ENOENT), throw a new Error with the message:
//       "Employees file not found: data/employees.csv"
//   - Let any other unexpected errors propagate as-is.


// ─── Task 4 ───────────────────────────────────────────────────────────────────
// Implement:
//   async function loadDepartments(): Promise<Department[]>
//
// Rules:
//   - Read the file at path: 'data/departments.json'
//   - Parse and return the array of Department objects.
//   - If the file is missing (ENOENT), throw a new Error with the message:
//       "Departments file not found: data/departments.json"
//   - Let any other unexpected errors propagate as-is.


// ─── Task 5 ───────────────────────────────────────────────────────────────────
// Create a class called ReportGenerator.
//
// Constructor: accepts (employees: Employee[], departments: Department[])
//
// Methods:
//
//   getAverageSalaryByDepartment(): Record<string, number>
//     Maps each department name to the average salary of its employees.
//     Round each average to 2 decimal places.
//
//   getTopEarnerByDepartment(): Record<string, string>
//     Maps each department name to the name of its highest-paid employee.
//
//   getHeadcountByDepartment(): Record<string, number>
//     Maps each department name to the number of employees in it.
//
//   generateReport(): object
//     Returns a single combined object with the keys:
//       averageSalaryByDepartment, topEarnerByDepartment,
//       headcountByDepartment, generatedAt (ISO timestamp string)


// ─── Task 6 ───────────────────────────────────────────────────────────────────
// Implement:
//   async function saveReport(report: object): Promise<void>
//
// Rules:
//   - Create the directory 'output/' if it does not already exist.
//   - Write the report as pretty-printed JSON (2-space indent) to
//     'output/report.json' encoded as UTF-8.


// ─── Task 7 — Main ────────────────────────────────────────────────────────────
// Complete the main() function below.
//
// Steps (in order):
//   1. Load employees and departments in parallel (single await).
//   2. Create a ReportGenerator with the loaded data.
//   3. Generate the report.
//   4. Save the report.
//   5. Log to stdout: "Report saved to output/report.json"
//
// Error handling:
//   - Catch any error, log its message to stderr, then exit with code 1.

async function main() {
  // your code here
}

main();
