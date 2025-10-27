'use client';

import React from 'react';
import { Box, Card, CardContent, Typography, List, ListItem, ListItemText, Divider, Grid } from '@mui/material';

// Sample data for demonstration purposes
const appointments = [
  { time: '09:00 AM', patient: 'Ana García', reason: 'Consulta General', status: 'Confirmada' },
  { time: '10:00 AM', patient: 'Luis Martínez', reason: 'Post-Operatorio', status: 'Paciente en espera' },
  { time: '11:00 AM', patient: 'Sofía Rodríguez', reason: 'Revisión de Resultados', status: 'En consulta' },
  { time: '02:00 PM', patient: 'Carlos Hernández', reason: 'Consulta General', status: 'Confirmada' },
];

const pendingTasks = {
  newAppointments: 3,
  labResults: 2,
  proposals: 1,
  messages: 4,
};

const DoctorPanelPage = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Centro de Mando del Doctor
      </Typography>
      <Grid container spacing={3}>
        {/* Agenda del Día */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Mi Día de un Vistazo
              </Typography>
              <List>
                {appointments.map((appt, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemText
                        primary={`${appt.time} - ${appt.patient}`}
                        secondary={`Motivo: ${appt.reason} | Estado: ${appt.status}`}
                      />
                    </ListItem>
                    {index < appointments.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Tareas Pendientes */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Tareas Pendientes
              </Typography>
              <List>
                <ListItem>
                  <ListItemText primary="Nuevas solicitudes de cita para aprobar" secondary={`${pendingTasks.newAppointments} pendientes`} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Resultados de laboratorio para revisar" secondary={`${pendingTasks.labResults} pendientes`} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Propuestas de plan pendientes" secondary={`${pendingTasks.proposals} pendientes`} />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText primary="Mensajes de pacientes sin leer" secondary={`${pendingTasks.messages} pendientes`} />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DoctorPanelPage;
