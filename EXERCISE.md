# Node.js Interview Exercise

## Scenario

You are building a small internal reporting tool. The company stores employee records in a CSV file and department info in a JSON file. Your job is to read, process, and summarize that data, then save the result to disk.

---

## Requirements

- **Node.js 22.6 or higher** — check with `node --version`
- **Run** `npm install` before running

### How to run

```
node --experimental-strip-types src/index.ts
```

---

## Project structure

```
.
├── data/
│   ├── employees.csv       ← provided, do not modify
│   └── departments.json    ← provided, do not modify
├── src/
│   └── index.ts            ← your work goes here
├── package.json
└── EXERCISE.md
```

---

## Tasks

Open `src/index.ts`. It contains type definitions and `TODO` comments for each task. Implement all 7 tasks in that file.

---

### Task 1 — `Employee` class

Create a class `Employee` that:

- **Constructor** accepts a `RawEmployee` (the raw string-valued object from the CSV) and parses its fields into proper types
- **Properties:**
  | Property | Type |
  |---|---|
  | `id` | `number` |
  | `name` | `string` |
  | `departmentId` | `number` |
  | `salary` | `number` |
  | `hireDate` | `Date` |
- **Getter** `yearsEmployed: number` — years between `hireDate` and today, rounded to **1 decimal place** (use 365.25 days/year)

---

### Task 2 — `parseCSV`

```ts
function parseCSV(content: string): RawEmployee[];
```

- Row 0 is the header; use those values as property names
- Each subsequent non-empty row becomes one `RawEmployee` object
- Trim whitespace from keys and values

---

### Task 3 — `loadEmployees`

```ts
async function loadEmployees(): Promise<Employee[]>;
```

- Read `data/employees.csv`
- Parse it with `parseCSV` and return `Employee` instances
- If the file is missing, throw: `"Employees file not found: data/employees.csv"`
- Let all other errors propagate unchanged

---

### Task 4 — `loadDepartments`

```ts
async function loadDepartments(): Promise<Department[]>;
```

- Read `data/departments.json`
- Return the parsed array of `Department` objects
- If the file is missing, throw: `"Departments file not found: data/departments.json"`
- Let all other errors propagate unchanged

---

### Task 5 — `ReportGenerator` class

```ts
class ReportGenerator {
  constructor(employees: Employee[], departments: Department[]);

  getAverageSalaryByDepartment(): Record<string, number>;
  getTopEarnerByDepartment(): Record<string, string>;
  getHeadcountByDepartment(): Record<string, number>;
  generateReport(): object;
}
```

| Method                         | Returns                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| `getAverageSalaryByDepartment` | Department name → average salary (rounded to 2 decimal places)                         |
| `getTopEarnerByDepartment`     | Department name → name of the highest-paid employee                                    |
| `getHeadcountByDepartment`     | Department name → number of employees                                                  |
| `generateReport`               | Combined object with the three metrics above plus a `generatedAt` ISO timestamp string |

---

### Task 6 — `saveReport`

```ts
async function saveReport(report: object): Promise<void>;
```

- Create the `output/` directory if it does not exist (do not throw if it already exists)
- Write the report as **pretty-printed JSON** (2-space indent, UTF-8) to `output/report.json`

---

### Task 7 — `main`

Wire everything together:

1. Load employees and departments **in parallel** (a single `await`)
2. Create a `ReportGenerator`
3. Generate and save the report
4. Print to stdout: `Report saved to output/report.json`
5. If anything throws, print the error message to **stderr** and exit with code **1**

---

## Expected output shape

`output/report.json` should look like:

```json
{
  "averageSalaryByDepartment": {
    "Engineering": 90500,
    "Marketing": 81666.67,
    "Operations": 69333.33,
    "Finance": 82000
  },
  "topEarnerByDepartment": {
    "Engineering": "Leo Jackson",
    "Marketing": "Henry Taylor",
    "Operations": "Grace Lee",
    "Finance": "Irene Davis"
  },
  "headcountByDepartment": {
    "Engineering": 4,
    "Marketing": 3,
    "Operations": 3,
    "Finance": 2
  },
  "generatedAt": "2026-05-03T..."
}
```

---

## Notes

- Use `node:fs/promises` for all file I/O (`readFile`, `writeFile`, `mkdir`)
- Use `node:path` if you need path helpers (optional)
- No external packages — only the Node.js standard library
- You may add helper functions if you find them useful
