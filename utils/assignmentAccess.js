export function parseJsonStringList(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === "string");
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function buildTeacherAssignmentScope(teacher, allowedSubjects, ownerIds) {
  const assignmentConditions = [];
  const assignedClasses = [...new Set([
    teacher.assigned_class,
    teacher.form_teacher_class,
  ].filter(Boolean))];
  if (assignedClasses.length) {
    assignmentConditions.push({ class: { in: assignedClasses } });
  }

  for (const subject of allowedSubjects) {
    const subjectMatches = [
      { subject_id: subject.id },
      ...(subject.name ? [{ subject_name: subject.name }] : []),
      ...(subject.code ? [{ subject_name: subject.code }] : []),
    ];
    const subjectClasses = [...new Set([
      ...parseJsonStringList(subject.classes),
      subject.class,
    ].filter(Boolean))];
    assignmentConditions.push({
      AND: [
        { OR: subjectMatches },
        ...(subjectClasses.length ? [{ class: { in: subjectClasses } }] : []),
      ],
    });
  }

  return assignmentConditions.length && ownerIds.length
    ? {
        AND: [
          { teacher_id: { in: ownerIds } },
          { OR: assignmentConditions },
        ],
      }
    : { id: { in: [] } };
}

export function isTeacherAssignmentInScope(teacher, allowedSubjects, assignment) {
  const assignedClasses = [
    teacher.assigned_class,
    teacher.form_teacher_class,
  ].filter(Boolean);
  if (assignedClasses.includes(assignment.class)) return true;

  return allowedSubjects.some((subject) => {
    const matchesSubject =
      assignment.subject_id === subject.id ||
      (subject.name && assignment.subject_name === subject.name) ||
      (subject.code && assignment.subject_name === subject.code);
    if (!matchesSubject) return false;

    const subjectClasses = [
      ...parseJsonStringList(subject.classes),
      subject.class,
    ].filter(Boolean);
    return subjectClasses.length === 0 || subjectClasses.includes(assignment.class);
  });
}
