import { useEffect, useState } from "react";
import { Plus, LoaderCircle } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { readingApi } from "../api/reading.api";

import type { Reading } from "../types/reading.types";
import type { Pagination as PaginationData } from "../types/api.types";
import type { ReadingFormData } from "../validators/reading.validator";

import { getErrorMessage } from "../utils/error";

import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ErrorAlert from "../components/ui/ErrorAlert";
import SuccessAlert from "../components/ui/SuccessAlert";
import EmptyState from "../components/ui/EmptyState";
import Pagination from "../components/ui/Pagination";

import ReadingForm from "../components/readings/ReadingForm";
import ReadingsTable from "../components/readings/ReadingsTable";
import DeleteReadingDialog from "../components/readings/DeleteReadingDialog";

export default function ReadingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [readings, setReadings] = useState<Reading[]>([]);

  const [pagination, setPagination] =
    useState<PaginationData | null>(null);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(
    () => searchParams.get("action") === "add"
  );

  const [isFormBusy, setIsFormBusy] = useState(false);

  const [editingReading, setEditingReading] =
    useState<Reading | undefined>();

  const [deletingReading, setDeletingReading] =
    useState<Reading | null>(null);

  useEffect(() => {
    let active = true;

    const fetchReadings = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await readingApi.getReadings(
          page,
          limit
        );

        if (!active) return;

        const lastPage = Math.max(
          response.pagination.totalPages,
          1
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setReadings(response.data);
        setPagination(response.pagination);
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchReadings();

    return () => {
      active = false;
    };
  }, [page, limit, refreshKey]);

  const refreshReadings = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const openAddForm = () => {
    setEditingReading(undefined);
    setIsFormOpen(true);
    setSuccess("");
  };

  const openEditForm = (reading: Reading) => {
    setEditingReading(reading);
    setIsFormOpen(true);
    setSuccess("");
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingReading(undefined);

    if (searchParams.has("action")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("action");

      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleSaveReading = async (
    data: ReadingFormData
  ) => {
    if (editingReading) {
      await readingApi.updateReading(
        editingReading.id,
        data
      );

      setSuccess("Reading updated successfully.");
    } else {
      await readingApi.createReading(data);

      setSuccess("Reading added successfully.");
      setPage(1);
    }

    closeForm();
    refreshReadings();
  };

  const handleDeleteReading = async () => {
    if (!deletingReading) return;

    await readingApi.deleteReading(deletingReading.id);

    setDeletingReading(null);
    setSuccess("Reading deleted successfully.");

    refreshReadings();
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Glucose Readings"
        description="Add, view and manage your daily blood glucose readings."
        action={
          <Button onClick={openAddForm}>
            <Plus size={18} />
            Add Reading
          </Button>
        }
      />

      {success && (
        <div className="mb-5">
          <SuccessAlert
            message={success}
            onClose={() => setSuccess("")}
          />
        </div>
      )}

      <div className="overflow-hidden rounded-xl border
        border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between
          border-b border-slate-100 px-6 py-5">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Reading History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your recorded glucose measurements.
            </p>
          </div>

          {pagination && (
            <span className="rounded-full bg-brand-50
              px-3 py-1.5 text-xs font-medium text-brand-700">

              {pagination.total} readings
            </span>
          )}
        </div>

        {isLoading ? (
          <div
            role="status"
            className="flex min-h-64 flex-col
              items-center justify-center gap-3"
          >
            <LoaderCircle
              size={32}
              className="animate-spin text-brand-600"
            />

            <p className="text-sm text-slate-500">
              Loading readings...
            </p>
          </div>
        ) : error ? (
          <div className="space-y-4 p-6">
            <ErrorAlert message={error} />

            <Button onClick={refreshReadings}>
              Try Again
            </Button>
          </div>
        ) : readings.length === 0 ? (
          <EmptyState
            title="No glucose readings yet"
            description="Add your first glucose reading to start tracking your measurements."
            action={
              <Button onClick={openAddForm}>
                <Plus size={18} />
                Add First Reading
              </Button>
            }
          />
        ) : (
          <ReadingsTable
            readings={readings}
            onEdit={openEditForm}
            onDelete={setDeletingReading}
          />
        )}

        {!isLoading && !error && pagination && (
          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        )}
      </div>

      {isFormOpen && (
        <Modal
          title={
            editingReading
              ? "Edit Glucose Reading"
              : "Add Glucose Reading"
          }
          description={
            editingReading
              ? "Update your recorded glucose measurement."
              : "Record your blood glucose measurement."
          }
          onClose={closeForm}
          isBusy={isFormBusy}
        >
          <ReadingForm
            key={editingReading?.id ?? "new-reading"}
            reading={editingReading}
            onSubmit={handleSaveReading}
            onCancel={closeForm}
            onBusyChange={setIsFormBusy}
          />
        </Modal>
      )}

      {deletingReading && (
        <DeleteReadingDialog
          reading={deletingReading}
          onConfirm={handleDeleteReading}
          onCancel={() => setDeletingReading(null)}
        />
      )}
    </div>
  );
}