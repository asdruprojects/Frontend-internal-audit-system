// RiskMatrixGeneralFilters.jsx
import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DescriptionIcon from "@mui/icons-material/Description";
import TableChartIcon from "@mui/icons-material/TableChart";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { getRiskMatrixGeneral } from "@/services/Report";
import { GenerateRiskMatrixGeneralPDF } from "./GenerateRiskMatrixGeneralPDF";
import { GenerateRiskMatrixGeneralDOCX } from "./GenerateRiskMatrixGeneralDOCX";
import { GenerateRiskMatrixGeneralXLSX } from "./GenerateRiskMatrixGeneralXLSX";

const RiskMatrixGeneralFilters = () => {
  const navigate = useNavigate();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [warning, setWarning] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm();

  const fetchAndExport = async (
    { slug, name, origin, probability, impact, inherent_risk, residual_risk },
    format
  ) => {
    try {
      setWarning("");
      setSuccess("");

      const data = await getRiskMatrixGeneral(
        slug,
        name,
        origin,
        probability,
        impact,
        inherent_risk,
        residual_risk
      );

      if (!data || data.length === 0) {
        setWarning("No se encontraron registros con los filtros aplicados.");
        setSnackbarOpen(true);
        return;
      }

      if (format === "pdf") {
        await GenerateRiskMatrixGeneralPDF(data);
        setSuccess("El archivo PDF se descargó correctamente");
      }
      if (format === "docx") {
        await GenerateRiskMatrixGeneralDOCX(data);
        setSuccess("El archivo Word se descargó correctamente");
      }
      if (format === "xlsx") {
        await GenerateRiskMatrixGeneralXLSX(data);
        setSuccess("El archivo Excel se descargó correctamente");
      }

      setSnackbarOpen(true);
    } catch (error) {
      setWarning(error.message);
      setSnackbarOpen(true);
    }
  };

  const handleVolver = () => {
    navigate("/report-audit-programs/report-options");
  };

  // ✅ Opciones específicas por campo
  const optionsByField = {
    probability: ["Alta", "Media", "Baja"],
    impact: ["Alto", "Medio", "Bajo"],
    inherent_risk: ["Alto", "Medio", "Bajo"],
    residual_risk: ["Alto", "Medio", "Bajo"],
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center">
      <Paper elevation={8} sx={{ padding: 4, width: 500 }}>
        <form
          onSubmit={handleSubmit((data) => fetchAndExport(data))}
          noValidate
        >
          <Stack spacing={3}>
            <Typography variant="h5" fontWeight="bold" textAlign="center">
              Filtros para Generar la Matriz de Riesgos General
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
            >
              Los siguientes campos no son obligatorios para generar el reporte.
              Su propósito es permitirte filtrar o especificar información más
              precisa en caso de ser necesario. Si los dejas vacíos, el reporte
              se generará con la totalidad de los datos del programa
              seleccionado.
            </Typography>
            {/* Campos de texto */}

            <Controller
              name="origin"
              control={control}
              render={({ field: { value, onChange } }) => (
                <FormControl fullWidth>
                  <InputLabel id="select-origin-label">Origen</InputLabel>
                  <Select
                    labelId="select-origin-label"
                    label="Origen"
                    value={value || ""}
                    onChange={(e) => onChange(e.target.value)}
                    renderValue={(selected) =>
                      selected === "" ? (
                        <span style={{ color: "#aaa" }}>
                          Seleccionar origen...
                        </span>
                      ) : (
                        selected
                      )
                    }
                  >
                    <MenuItem value="">
                      <em>Sin selección</em>
                    </MenuItem>
                    <MenuItem value="Interno">Interno</MenuItem>
                    <MenuItem value="Externo">Externo</MenuItem>
                  </Select>
                </FormControl>
              )}
            />

            {/* Selects dinámicos */}
            {[
              { name: "probability", label: "Probabilidad" },
              { name: "impact", label: "Impacto" },
              { name: "inherent_risk", label: "Riesgo Inherente" },
              { name: "residual_risk", label: "Riesgo Residual" },
            ].map((field) => (
              <Controller
                key={field.name}
                name={field.name}
                control={control}
                render={({ field: { value, onChange } }) => (
                  <FormControl fullWidth>
                    <InputLabel id={`select-${field.name}-label`}>
                      {field.label}
                    </InputLabel>
                    <Select
                      labelId={`select-${field.name}-label`}
                      label={field.label}
                      value={value || ""}
                      onChange={(e) => onChange(e.target.value)}
                      renderValue={(selected) =>
                        selected === "" ? (
                          <span style={{ color: "#aaa" }}>
                            Seleccionar {field.label.toLowerCase()}...
                          </span>
                        ) : (
                          selected
                        )
                      }
                    >
                      <MenuItem value="">
                        <em>Sin selección</em>
                      </MenuItem>
                      {optionsByField[field.name].map((option) => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            ))}

            <TextField
              label="Código"
              fullWidth
              {...register("slug", {
                pattern: {
                  value: /^[A-Za-z0-9_-]*$/,
                  message:
                    "Solo se permiten letras, números, guiones o guiones bajos",
                },
              })}
              error={!!errors.slug}
              helperText={errors.slug?.message}
            />

            <TextField
              label="Nombre del Riesgo"
              fullWidth
              {...register("name", {
                pattern: {
                  value: /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]*$/,
                  message: "Solo se permiten letras, números y espacios",
                },
              })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            {/* Botones */}
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                variant="contained"
                color="error"
                startIcon={<PictureAsPdfIcon />}
                disabled={isSubmitting}
                sx={{
                  mt: 2,
                  borderRadius: "20px",
                  px: "20px",
                  py: "8px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                }}
                onClick={handleSubmit((data) => fetchAndExport(data, "pdf"))}
              >
                PDF
              </Button>

              <Button
                variant="contained"
                color="primary"
                startIcon={<DescriptionIcon />}
                disabled={isSubmitting}
                sx={{
                  mt: 2,
                  borderRadius: "20px",
                  px: "20px",
                  py: "8px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                }}
                onClick={handleSubmit((data) => fetchAndExport(data, "docx"))}
              >
                Word
              </Button>

              <Button
                variant="contained"
                color="success"
                startIcon={<TableChartIcon />}
                disabled={isSubmitting}
                sx={{
                  mt: 2,
                  borderRadius: "20px",
                  px: "20px",
                  py: "8px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                }}
                onClick={handleSubmit((data) => fetchAndExport(data, "xlsx"))}
              >
                Excel
              </Button>

              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={handleVolver}
                sx={{
                  mt: 2,
                  borderRadius: "20px",
                  px: "20px",
                  py: "8px",
                  fontWeight: "bold",
                  textTransform: "uppercase",
                }}
              >
                Volver
              </Button>
            </Stack>
          </Stack>
        </form>
      </Paper>

      {/* Snackbar de mensajes */}
      <Snackbar
        open={snackbarOpen}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        autoHideDuration={4000}
      >
        {warning ? (
          <Alert
            severity="warning"
            onClose={() => setSnackbarOpen(false)}
            sx={{ fontWeight: "bold" }}
          >
            {warning}
          </Alert>
        ) : success ? (
          <Alert
            severity="success"
            onClose={() => setSnackbarOpen(false)}
            sx={{ fontWeight: "bold" }}
          >
            {success}
          </Alert>
        ) : null}
      </Snackbar>
    </Box>
  );
};

export default RiskMatrixGeneralFilters;
