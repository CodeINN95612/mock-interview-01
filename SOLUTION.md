# INTERVIEWER GUIDE — Solution & Evaluation

> **Keep this file closed during the interview.**

---

## Quick reference: expected output

Running `node --experimental-strip-types src/index.ts` from the project root should produce `output/report.json` with these exact values (the `generatedAt` timestamp will vary):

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

## Full solution

```typescript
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

// ─── Task 1 — Employee class ──────────────────────────────────────────────────

class Employee {
  id: number;
  name: string;
  departmentId: number;
  salary: number;
  hireDate: Date;

  constructor(raw: RawEmployee) {
    this.id = parseInt(raw.id, 10);
    this.name = raw.name;
    this.departmentId = parseInt(raw.department_id, 10);
    this.salary = parseFloat(raw.salary);
    this.hireDate = new Date(raw.hire_date);
  }

  get yearsEmployed(): number {
    const ms = Date.now() - this.hireDate.getTime();
    return Math.round((ms / (1000 * 60 * 60 * 24 * 365.25)) * 10) / 10;
  }
}

// ─── Task 2 — parseCSV ────────────────────────────────────────────────────────

function parseCSV(content: string): RawEmployee[] {
  const lines = content.trim().split('\n').filter(l => l.trim() !== '');
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj: Record<string, string> = {};
    headers.forEach((header, i) => {
      obj[header] = values[i] ?? '';
    });
    return obj as RawEmployee;
  });
}

// ─── Task 3 — loadEmployees ───────────────────────────────────────────────────

async function loadEmployees(): Promise<Employee[]> {
  const filePath = 'data/employees.csv';
  try {
    const content = await readFile(filePath, 'utf-8');
    return parseCSV(content).map(raw => new Employee(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`Employees file not found: ${filePath}`);
    }
    throw error;
  }
}

// ─── Task 4 — loadDepartments ─────────────────────────────────────────────────

async function loadDepartments(): Promise<Department[]> {
  const filePath = 'data/departments.json';
  try {
    const content = await readFile(filePath, 'utf-8');
    return JSON.parse(content) as Department[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`Departments file not found: ${filePath}`);
    }
    throw error;
  }
}

// ─── Task 5 — ReportGenerator ────────────────────────────────────────────────

class ReportGenerator {
  private employees: Employee[];
  private departments: Department[];
  private departmentById: Map<number, Department>;

  constructor(employees: Employee[], departments: Department[]) {
    this.employees = employees;
    this.departments = departments;
    this.departmentById = new Map(departments.map(d => [d.id, d]));
  }

  getAverageSalaryByDepartment(): Record<string, number> {
    const acc: Record<string, { total: number; count: number }> = {};
    for (const emp of this.employees) {
      const dept = this.departmentById.get(emp.departmentId);
      if (!dept) continue;
      if (!acc[dept.name]) acc[dept.name] = { total: 0, count: 0 };
      acc[dept.name].total += emp.salary;
      acc[dept.name].count += 1;
    }
    const result: Record<string, number> = {};
    for (const [name, { total, count }] of Object.entries(acc)) {
      result[name] = Math.round((total / count) * 100) / 100;
    }
    return result;
  }

  getTopEarnerByDepartment(): Record<string, string> {
    const best: Record<string, Employee> = {};
    for (const emp of this.employees) {
      const dept = this.departmentById.get(emp.departmentId);
      if (!dept) continue;
      if (!best[dept.name] || emp.salary > best[dept.name].salary) {
        best[dept.name] = emp;
      }
    }
    const result: Record<string, string> = {};
    for (const [name, emp] of Object.entries(best)) {
      result[name] = emp.name;
    }
    return result;
  }

  getHeadcountByDepartment(): Record<string, number> {
    const result: Record<string, number> = {};
    for (const emp of this.employees) {
      const dept = this.departmentById.get(emp.departmentId);
      if (!dept) continue;
      result[dept.name] = (result[dept.name] ?? 0) + 1;
    }
    return result;
  }

  generateReport(): object {
    return {
      averageSalaryByDepartment: this.getAverageSalaryByDepartment(),
      topEarnerByDepartment: this.getTopEarnerByDepartment(),
      headcountByDepartment: this.getHeadcountByDepartment(),
      generatedAt: new Date().toISOString(),
    };
  }
}

// ─── Task 6 — saveReport ──────────────────────────────────────────────────────

async function saveReport(report: object): Promise<void> {
  await mkdir('output', { recursive: true });
  await writeFile('output/report.json', JSON.stringify(report, null, 2), 'utf-8');
}

// ─── Task 7 — main ────────────────────────────────────────────────────────────

async function main() {
  try {
    const [employees, departments] = await Promise.all([
      loadEmployees(),
      loadDepartments(),
    ]);
    const generator = new ReportGenerator(employees, departments);
    const report = generator.generateReport();
    await saveReport(report);
    console.log('Report saved to output/report.json');
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}

main();
```

---

## Scoring rubric

Total: **70 points**. Anything above 50 is a strong pass.

| Task | Points | What earns full marks |
|---|---|---|
| 1 — Employee class | 10 | Correct types, proper parsing (`parseInt`/`parseFloat`/`new Date`), `get` keyword on computed property, correct formula |
| 2 — parseCSV | 10 | Header-driven, trims whitespace, skips empty lines, returns correct shape |
| 3 — loadEmployees | 10 | `async/await`, reads correct path, returns `Employee[]`, discriminates `ENOENT`, re-throws others |
| 4 — loadDepartments | 5 | Same error pattern, correct path, correct type |
| 5 — ReportGenerator | 20 | All four methods correct and returning right types; internal lookup map preferred over repeated `.find()` |
| 6 — saveReport | 5 | `mkdir recursive`, pretty-printed JSON, UTF-8 |
| 7 — main | 10 | `Promise.all` for parallel load, correct error/exit pattern |

---

## Task-by-task evaluation notes

### Task 1 — Employee class (10 pts)

**Full marks:**
- Uses `parseInt(x, 10)` or `Number(x)` — not just `+x` (though `+x` works and is acceptable)
- `hireDate` is an actual `Date` object, not a string
- `get yearsEmployed()` uses the `get` keyword (getter syntax), not a plain method

**Partial credit (−2 to −4):**
- Uses a regular method instead of a getter
- Off-by-one on rounding (e.g., `Math.round(years)` instead of `Math.round(years * 10) / 10`)

**Red flag:**
- Stores all raw values as strings and never parses them — shows they don't understand the type system

---

### Task 2 — parseCSV (10 pts)

**Full marks:**
- Splits on `\n`, takes row 0 as headers, maps remaining rows to objects, trims whitespace

**Partial credit (−2):**
- Does not trim, causing downstream issues
- Does not filter empty lines (breaks on trailing newline)

**Do not penalize:**
- Not handling quoted fields with commas inside — the provided data has no such cases and it's not required

**Green flag:**
- Mentions or handles Windows line endings (`\r\n`) — shows production awareness

---

### Task 3 & 4 — File loading (10 + 5 pts)

**Full marks:**
- Uses `await readFile(path, 'utf-8')` — specifying encoding to get a string, not a Buffer
- Catches the error, checks `.code === 'ENOENT'`, throws a new Error with the exact specified message, re-throws everything else
- Does **not** swallow unexpected errors

**Common mistake (−3):**
- `catch (e) { throw new Error(...) }` for all errors — eats the real error on e.g. permission denied

**Probe question:** *"What happens if the file exists but the process doesn't have read permission?"* — a good answer: the `ENOENT` check passes that through; a bad answer: the catch block swallows it.

---

### Task 5 — ReportGenerator (20 pts)

This is the meatiest task. Assign points per method:

- `getAverageSalaryByDepartment` — 6 pts (correct grouping, correct rounding)
- `getTopEarnerByDepartment` — 5 pts (correct comparison logic)
- `getHeadcountByDepartment` — 4 pts
- `generateReport` — 5 pts (correct shape, `toISOString()` for timestamp)

**Full marks — look for:**
- Builds a `Map<number, Department>` in the constructor rather than calling `departments.find()` inside every loop — O(1) vs O(n) lookup
- Uses `private` on internal fields
- Does not mix up department `id` (number) with department `name` (string) as map keys

**Partial credit (−2 per method):**
- Uses `.find()` in a loop (works but O(n²))
- Skips checking for unknown `departmentId` (fragile with real data)

**Probe question:** *"If you had 100k employees and 1k departments, what's the performance difference between your solution and using `.find()` per employee?"* — tests algorithmic awareness.

---

### Task 6 — saveReport (5 pts)

**Full marks:**
- `mkdir('output', { recursive: true })` — the `recursive: true` is critical; without it the call throws if the directory already exists
- `JSON.stringify(report, null, 2)` — 2-space indent

**Red flag:**
- Does not create the directory at all — assumes it exists

---

### Task 7 — main (10 pts)

**Full marks:**
- `Promise.all([loadEmployees(), loadDepartments()])` — both fire simultaneously
- `console.error(...)` + `process.exit(1)` in the catch block
- Clean, readable wiring

**Partial credit (−4):**
- Loads sequentially with two separate `await` calls — works, but misses the parallelism requirement
- Uses `process.exit(0)` instead of `1` on error

**Probe question:** *"Why does it matter to load them in parallel here?"* — they should explain that both are independent I/O operations; awaiting them one by one wastes time equal to the slower file's read time.

---

## Green flags (bonus signals — not scored, but note them)

- Uses `private readonly` on `ReportGenerator` fields
- Adds TypeScript return-type annotations on all functions (not just the class)
- Considers what happens if a `department_id` in the CSV has no matching department
- Mentions that `--experimental-strip-types` means no enum support (shows they've read the docs)
- Adds a type guard instead of `as Error` cast in the catch block

---

## Red flags (potential deal-breakers)

- Uses `require()` instead of `import` — shows unfamiliarity with ESM or TypeScript
- Uses `fs.readFileSync` — ignores the async requirement entirely
- Types everything as `any` to avoid dealing with TypeScript
- No error handling at all in `main` — does not understand that async errors need explicit catching
- Uses `JSON.stringify(report)` with no indentation — technically works but misses the "pretty-printed" spec

---

## Discussion questions (after they finish)

These are open-ended — use them to probe depth, not to trick.

1. **Streaming:** *"Our employee file might grow to several gigabytes. How would you change the CSV reading approach?"* — expect mention of `node:stream` or `readline`.

2. **Validation:** *"What if someone corrupts the CSV and a salary cell contains the string `'banana'`? Where would the bug surface and how would you defend against it?"*

3. **Testing:** *"How would you write a unit test for `getAverageSalaryByDepartment` without touching the filesystem?"* — expect them to describe passing mock data to the constructor.

4. **Concurrency:** *"If we needed to write five separate report files instead of one, how would you structure the writes?"* — expect `Promise.all` on the writes.

5. **TypeScript deeper:** *"Why did you cast `error as Error` (or `error as NodeJS.ErrnoException`) in the catch block? Is there a safer way?"* — a strong answer mentions that `error` is `unknown` in modern TypeScript and describes a type guard.
