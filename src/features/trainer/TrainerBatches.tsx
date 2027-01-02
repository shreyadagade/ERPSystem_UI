import { apiErrorMessage } from "@/core/http/errors";
import { AutoDismissAlert } from "@/components/AutoDismissAlert";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { trainerApi } from "@/api/studentApi";
import { batchApi } from "@/api/batchApi";
import { userSession } from "@/core/auth/session";
import "./Trainer.css";

interface Batch {
    batchId: number;
    batchName: string;
    courseName?: string;
    startDate?: string;
    endDate?: string;
    batchTime?: string;
    studentCount?: number;
    trainerName?: string;
    totalLectures?: number;
    attendedLectures?: number;
    completedLectures?: number;
    remainingLectures?: number;
    completedPercentage?: number;
    batchStatus?: string;
    isScheduleGenerated?: boolean;
}
const read = (row: Record<string, unknown>, ...keys: string[]) =>
    keys.map((key) => row[key]).find((value) => value !== undefined && value !== null && value !== "");
const formatDate = (value?: string) =>
    value && !Number.isNaN(new Date(value).getTime()) ? new Date(value).toLocaleDateString("en-IN") : "—";

export default function TrainerBatches() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const isPrivilegedUser = userSession.hasAnyRole(["Admin", "Super User"]);
    async function load() {
        setLoading(true);
        setError("");
        try {
            const rows = isPrivilegedUser ? await batchApi.getAll() : await trainerApi.getMyBatches();
            const batchList = rows
                .map((row) => ({
                    batchId: Number(read(row, "batchId", "batch_id", "id") ?? 0),
                    batchName: String(read(row, "batchName", "batch_name", "name") ?? "Unnamed Batch"),
                    courseName: String(
                        read(row, "courseName", "course_name", "course", "topicName", "topic_name") ?? ""
                    ),
                    trainerName: String(
                        read(row, "employee_name", "employeeName", "trainer_name", "trainerName") ?? ""
                    ),
                    startDate: String(read(row, "startDate", "start_date") ?? ""),
                    endDate: String(read(row, "endDate", "end_date") ?? ""),
                    batchTime: String(read(row, "batchTime", "batch_time") ?? ""),
                    studentCount: Number(read(row, "studentCount", "student_count", "totalStudents") ?? 0),
                    totalLectures: Number(read(row, "totalLectures", "total_lectures") ?? 0),
                    completedLectures: Number(read(row, "completedLectures", "completed_lectures") ?? 0),
                    remainingLectures: Number(read(row, "remainingLectures", "remaining_lectures") ?? 0),
                    // completedPercentage: Number(read(row, "completedPercentage", "completed_percentage") ?? 0),
                    completedPercentage: (() => {
                        const total = Number(read(row, "totalLectures", "total_lectures") ?? 0);
                        const completed = Number(read(row, "completedLectures", "completed_lectures") ?? 0);

                        return total > 0 ? Math.round((completed / total) * 100) : 0;
                    })(),
                    batchStatus: String(read(row, "batchStatus", "batch_status") ?? ""),
                    isScheduleGenerated: Boolean(read(row, "isScheduleGenerated", "is_schedule_generated")),
                }))
                .filter((batch) => batch.batchId > 0);

            const updatedBatches = await Promise.all(
                batchList.map(async (batch) => {
                    try {
                        const details = await trainerApi.getBatchDetails(batch.batchId);

                        return {
                            ...batch,
                            attendedLectures: Number(read(details, "attended_lectures", "attendedLectures") ?? 0),
                        };
                    } catch {
                        return { ...batch, attendedLectures: 0 };
                    }
                })
            );

            setBatches(updatedBatches);
        } catch (err) {
            console.error("Trainer batches load failed:", err);
            setError(
                apiErrorMessage(
                    err,
                    "Unable to load assigned batches. Check the API request and your session, then retry."
                )
            );
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        void load();
    }, []);
    return (
        <section className="container-fluid py-3 trainer-workspace trainer-batches-page">
            <div className="trainer-page-heading d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
                <div>
                    <span className="trainer-eyebrow">TRAINING WORKSPACE</span>
                    <h6 className="h3 mb-1">Batches</h6>
                    <p className="text-muted mb-0">{isPrivilegedUser ? "" : ""}</p>
                </div>
                <button className="btn btn-outline-primary" onClick={() => void load()} disabled={loading}>
                    <i className="bi bi-arrow-clockwise me-1" />
                    Refresh
                </button>
            </div>
            {error && <AutoDismissAlert className="alert alert-danger" message={error} />}
            {loading ? (
                <div className="text-center py-5">
                    <span className="spinner-border me-2" />
                    Loading assigned batches...
                </div>
            ) : batches.length ? (
                <div className="row g-3">
                    {batches.map((batch) => (
                        <div className="col-md-6 col-xl-4" key={batch.batchId}>
                            <article className="card trainer-batch-card h-100">
                                <div className="card-body">
                                    <div className="text-center">
                                        <b>{batch.batchName}</b>
                                    </div>

                                    <div className="trainer-batch-divider"></div>
                                    <div className="small mb-2 trainer-batch-info">
                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Topic</span>
                                            <span>:</span>
                                            <span>{batch.courseName || '—'}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Trainer</span>
                                            <span>:</span>
                                            <span>{batch.trainerName || '—'}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Start Date</span>
                                            <span>:</span>
                                            <span>{formatDate(batch.startDate)}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Batch Time</span>
                                            <span>:</span>
                                            <span>{batch.batchTime || '—'}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Students</span>
                                            <span>:</span>
                                            <span>{batch.studentCount ?? 0}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Lectures</span>
                                            <span>:</span>
                                            <span>{batch.totalLectures ?? 0}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Completed</span>
                                            <span>:</span>
                                            <span>{batch.completedLectures ?? 0}</span>
                                        </div>

                                        <div className="trainer-batch-info-row mb-2">
                                            <span>Remaining</span>
                                            <span>:</span>
                                            <span>{batch.remainingLectures ?? 0}</span>
                                        </div>
                                    </div>

                                    <div className="progress mb-3">
                                        <div
                                            className="progress-bar"
                                            role="progressbar"
                                            style={{
                                                width: `${Math.min(100, Math.max(0, batch.completedPercentage ?? 0))}%`,
                                            }}
                                        >
                                            {batch.completedPercentage ?? 0}%
                                        </div>
                                    </div>

                                    <div className="trainer-batch-actions">
                                        <Link
                                            className="btn btn-primary btn-sm"
                                            to={`/main/trainer/batches/${batch.batchId}`}
                                        >
                                            Batch Details
                                        </Link>

                                        <button
                                            type="button"
                                            className="btn btn-success btn-sm"
                                        >
                                            Generate Exam
                                        </button>   
                                    </div>
                                </div>
                            </article>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="alert alert-info">
                    {error
                        ? "Batch list is unavailable."
                        : isPrivilegedUser
                            ? "No batches are currently available."
                            : "No batches are currently assigned to this trainer."}
                </div>
            )}
        </section>
    );
}
