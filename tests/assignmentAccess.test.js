import assert from "node:assert/strict";
import test from "node:test";
import { buildTeacherAssignmentScope, parseJsonStringList } from "../utils/assignmentAccess.js";

test("assignment scope includes assigned classes and subjects only in their assigned classes", () => {
  const scope = buildTeacherAssignmentScope(
    { assigned_class: "Primary 4A", form_teacher_class: null },
    [{ id: "subject-1", name: "English", classes: ["JSS 1A", "JSS 1B"] }],
  );

  assert.deepEqual(scope, {
    OR: [
      { class: { in: ["Primary 4A"] } },
      {
        AND: [
          { OR: [{ subject_id: "subject-1" }, { subject_name: "English" }] },
          { class: { in: ["JSS 1A", "JSS 1B"] } },
        ],
      },
    ],
  });
});

test("assignment scope fails closed when the teacher has no assigned class or subject", () => {
  assert.deepEqual(buildTeacherAssignmentScope({}, []), { id: { in: [] } });
});

test("assigned subject without class restrictions remains limited to that subject", () => {
  assert.deepEqual(
    buildTeacherAssignmentScope({}, [{ id: "subject-2", code: "MTH" }]),
    {
      OR: [
        {
          AND: [
            { OR: [{ subject_id: "subject-2" }, { subject_name: "MTH" }] },
          ],
        },
      ],
    },
  );
});

test("class-list parsing accepts arrays and JSON arrays, rejecting malformed values", () => {
  assert.deepEqual(parseJsonStringList(["JSS 1A", 4]), ["JSS 1A"]);
  assert.deepEqual(parseJsonStringList('["JSS 1A"]'), ["JSS 1A"]);
  assert.deepEqual(parseJsonStringList("{invalid"), []);
});
