
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { batchApi, batchScheduleApi, scheduleAttendanceApi } from "@/api/batchApi";
import { apiErrorMessage } from "@/core/http/errors";
import "./StudentBatchDetails.css";

type Row = Record<string, unknown>;
type Tab = "details" | "schedule" | "exams";

function record(value: unknown): Row {
    return value && typeof value === "object" && !Array.isArray(value)
        ? value as Row
        : {};
}

function field(row: Row, ...keys: string[]): unknown {
    for (const key of keys) {
        const value = row[key];
        if (value !== undefined && value !== null && value !== "") return value;
    }
    return null;
}

function text(row: Row, ...keys: string[]): string {
    const value = field(row, ...keys);
    return value === null ? "—" : String(value);
}

function rowsFrom(value: unknown): Row[] {
    if (Array.isArray(value)) return value.map(record);

    const root = record(value);
    for (const key of ["data", "result", "items", "records", "schedules", "value", "$values"]) {
        const nested = root[key];
        if (Array.isArray(nested)) return nested.map(record);
        if (nested && typeof nested === "object") return rowsFrom(nested);
    }
    return [];
}

function formatDate(value: unknown): string {
    if (!value) return "—";

    const raw = String(value);
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);

    if (!match) return raw;

    return `${Number(match[2])}/${Number(match[3])}/${match[1]}`;
}

export default function StudentBatchDetails({
    registrationIds,
}: {
    registrationIds: number[];
}) {
    const { batchId: rawBatchId } = useParams<{ batchId: string }>();
    const batchId = Number(rawBatchId);

    const [activeTab, setActiveTab] = useState<Tab>("details");
    const [batch, setBatch] = useState<Row>({});
    const [schedules, setSchedules] = useState<Row[]>([]);
    const [attendanceRows, setAttendanceRows] = useState<Row[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadBatch() {
            if (!Number.isSafeInteger(batchId) || batchId <= 0) {
                setError("Invalid batch selected.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            try {
                const [batchResponse, scheduleResponse, attendanceResponse] =
                    await Promise.all([
                        batchApi.getById(batchId),
                        batchScheduleApi.getByBatch(batchId),
                        scheduleAttendanceApi.getAll(),
                    ]);

                if (!active) return;

                const root = record(batchResponse);
                const details = record(
                    field(root, "data", "result", "batch", "Batch")
                );
                setAttendanceRows(rowsFrom(attendanceResponse));
                setBatch(Object.keys(details).length ? details : root);
                setSchedules(rowsFrom(scheduleResponse));
            } catch (err) {
                if (active) {
                    setError(apiErrorMessage(err, "Batch details could not be loaded."));
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadBatch();

        return () => {
            active = false;
        };
    }, [batchId]);

    const batchName = text(batch, "batchName", "batch_name", "batch_Name", "name");
    const topic = text(batch, "topicName", "topic_name", "topic_Name");
    const trainer = text(
        batch,
        "employeeName",
        "employee_name",
        "trainerName",
        "trainer_name"
    );
    const startDate = formatDate(
        field(batch, "startDate", "start_date", "start_Date")
    );
    const timing = text(batch, "batchTime", "batch_time", "batch_Time");

    const completed = Number(
        field(batch, "completedLectures", "completed_lectures") ?? 0
    );
    const total = Number(
        field(batch, "totalLectures", "total_lectures") ?? 0
    );

    const progress = total > 0
        ? Math.min(100, Math.round((completed / total) * 100))
        : 0;

    const studentCount = text(
        batch,
        "totalStudents",
        "total_students",
        "studentCount",
        "student_count"
    );

    console.log("Schedule Debug:", schedules.map((row) => ({
        batchScheduleId: field(
            row,
            "batchScheduleId",
            "batch_schedule_id",
            "id"
        ),
        contentName: field(row, "contentName", "content_name")
    })));

    const getStudentAttendance = (schedule: Row) => {
        const scheduleId = Number(
            field(schedule, "batchScheduleId", "batch_schedule_id", "id")
        );

        console.log("Attendance Debug:", {
            scheduleId,
            registrationIds,
            attendanceRecords: attendanceRows.map((row) => ({
                scheduleId: field(
                    row,
                    "schedule_attendance_id",
                    "scheduleAttendanceId"
                ),
                registrationId: field(
                    row,
                    "registration_id",
                    "registrationId"
                ),
                isPresent: field(row, "is_present", "isPresent")
            }))
        });

        return attendanceRows.find((attendance) => {
            const attendanceScheduleId = Number(
                field(attendance, "schedule_attendance_id", "scheduleAttendanceId")
            );

            const registrationId = Number(
                field(attendance, "registration_id", "registrationId")
            );

            return (
                attendanceScheduleId === scheduleId &&
                registrationIds.includes(registrationId)
            );
        });
    };
    return (

        <div className="sp-section-page sp-batch-detail-page">
            <div className="sp-batch-detail-heading">
                <h5>{topic} ({batchName})</h5>
            </div>

            <div className="sp-batch-detail-tabs" role="tablist">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "details"}
                    className={activeTab === "details" ? "active" : ""}
                    onClick={() => setActiveTab("details")}
                >
                    Batch Details
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "schedule"}
                    className={activeTab === "schedule" ? "active" : ""}
                    onClick={() => setActiveTab("schedule")}
                >
                    Batch Schedule
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "exams"}
                    className={activeTab === "exams" ? "active" : ""}
                    onClick={() => setActiveTab("exams")}
                >
                    Batch Exams
                </button>
            </div>

            {loading && (
                <div className="sp-batch-detail-panel" role="status">
                    Loading batch details...
                </div>
            )}

            {!loading && error && (
                <div className="sp-alert" role="alert">{error}</div>
            )}

            {!loading && !error && activeTab === "details" && (
                <section className="sp-batch-detail-panel">
                    <h4>Batch Details</h4>

                    <div className="sp-batch-detail-information">
                        <div><span>Batch Name :</span><strong>{batchName}</strong></div>
                        <div><span>Topic :</span><strong>{topic}</strong></div>
                        <div><span>Trainer :</span><strong>{trainer}</strong></div>
                        <div><span>Start Date :</span><strong>{startDate}</strong></div>
                        <div><span>Timing :</span><strong>{timing}</strong></div>
                        <div><span>Students :</span><strong>{studentCount}</strong></div>
                        <div><span>Lectures :</span><strong>{completed} / {total}</strong></div>
                    </div>

                    <div className="sp-batch-detail-completion">
                        <strong>{progress.toFixed(2)}% Completed</strong>
                        <div
                            className="sp-batch-detail-progress"
                            role="progressbar"
                            aria-valuenow={progress}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            <div style={{ width: `${progress}%` }}>
                                {progress >= 10 ? `${progress}%` : ""}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {!loading && !error && activeTab === "schedule" && (
                <section className="sp-batch-detail-panel">
                    <h4>Batch Schedule</h4>

                    {schedules.length ? (
                        <div className="sp-batch-schedule-table-wrap">
                            <table className="sp-batch-schedule-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Content Name</th>
                                        <th>Expected Date</th>
                                        <th>Actual Date</th>

                                        <th>Status</th>
                                        <th>Attendance</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {schedules.map((schedule, index) => {
                                        const expectedDate = field(
                                            schedule,
                                            "expectedDate",
                                            "expected_date"
                                        );

                                        const actualDate = field(
                                            schedule,
                                            "actualDate",
                                            "actual_date"
                                        );
                                        const attendance = getStudentAttendance(schedule);

                                        const isPresent = Number(
                                            field(attendance ?? {}, "is_present", "isPresent")
                                        );

                                        const attendanceLabel = !attendance
                                            ? "Not Marked"
                                            : isPresent === 1
                                                ? "Present"
                                                : "Absent";

                                        const attendanceClass = !attendance
                                            ? "sp-attendance-not-marked"
                                            : isPresent === 1
                                                ? "sp-attendance-present"
                                                : "sp-attendance-absent";
                                        return (
                                            <tr
                                                key={String(
                                                    field(
                                                        schedule,
                                                        "batchScheduleId",
                                                        "batch_schedule_id",
                                                        "id"
                                                    ) ?? index
                                                )}
                                            >
                                                <td>{index + 1}</td>

                                                <td>
                                                    {text(
                                                        schedule,
                                                        "contentName",
                                                        "content_name",
                                                        "topicName",
                                                        "topic_name",
                                                        "title"
                                                    )}
                                                </td>

                                                <td>{formatDate(expectedDate)}</td>
                                                {/* <td>{formatDay(expectedDate)}</td> */}

                                                <td>{formatDate(actualDate)}</td>
                                                {/* <td>{formatDay(actualDate)}</td> */}

                                                <td>{text(schedule, "status")}</td>
                                                <td>
                                                    <span className={attendanceClass}>
                                                        {attendanceLabel}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="sp-muted">No batch schedule available.</p>
                    )}
                </section>
            )}

            {!loading && !error && activeTab === "exams" && (
                <section className="sp-batch-detail-panel">
                    <h4>Batch Exams</h4>
                    <p className="sp-muted">
                        No batch exam information is currently available.
                    </p>
                </section>
            )}
        </div>
    );
}
