//! Simulated warehouse environment sensors.
//!
//! One scenario: a dock door on the cold-chain zone is left open, the zone warms,
//! alerts fire and the batches stored there are flagged. All readings are generated
//! here; no physical sensors are connected. State is held in memory.

use serde::Serialize;

pub const STEP_MINUTES: u32 = 5;
const BASE_TEMP: f64 = 5.0;
const MIN_TEMP: f64 = 2.0;
const MAX_TEMP: f64 = 8.0;
const WARN_TEMP: f64 = 7.0;
const DOCK_TEMP: f64 = 14.0;
const DRIFT_PER_STEP: f64 = 0.9;
const MAX_HUMIDITY: f64 = 65.0;
const HISTORY_LIMIT: usize = 60;
const COLD_ZONE: &str = "cold-chain";
const DOCK_DOOR: &str = "D3";

#[derive(Debug, Clone, Serialize)]
pub struct Reading {
    pub minute: u32,
    pub temperature_c: f64,
    pub door_open: bool,
}

#[derive(Debug, Clone)]
pub struct EnvironmentState {
    minute: u32,
    temperature_c: f64,
    door_opened_at: Option<u32>,
    excursion_minutes: u32,
    history: Vec<Reading>,
}

#[derive(Debug, Serialize)]
pub struct Zone {
    pub id: &'static str,
    pub name: &'static str,
    pub temperature_c: f64,
    pub humidity_pct: f64,
    pub min_temp_c: f64,
    pub max_temp_c: f64,
    pub max_humidity_pct: f64,
    pub status: &'static str,
    pub dock_door: Option<&'static str>,
    pub door_open: bool,
}

#[derive(Debug, Serialize)]
pub struct Alert {
    pub severity: &'static str,
    pub message: String,
}

#[derive(Debug, Serialize)]
pub struct Batch {
    pub batch_number: &'static str,
    pub product: &'static str,
    pub zone: &'static str,
    pub units: u32,
    pub expiry: &'static str,
    pub status: &'static str,
}

#[derive(Debug, Serialize)]
pub struct Snapshot {
    pub simulated: bool,
    pub warehouse: &'static str,
    pub minute: u32,
    pub step_minutes: u32,
    pub door_open: bool,
    pub door_open_minutes: u32,
    pub excursion_minutes: u32,
    pub zones: Vec<Zone>,
    pub alerts: Vec<Alert>,
    pub batches: Vec<Batch>,
    pub history: Vec<Reading>,
}

fn round1(value: f64) -> f64 {
    (value * 10.0).round() / 10.0
}

impl Default for EnvironmentState {
    fn default() -> Self {
        Self {
            minute: 0,
            temperature_c: BASE_TEMP,
            door_opened_at: None,
            excursion_minutes: 0,
            history: vec![Reading {
                minute: 0,
                temperature_c: BASE_TEMP,
                door_open: false,
            }],
        }
    }
}

impl EnvironmentState {
    pub fn set_door(&mut self, open: bool) {
        if !open {
            self.door_opened_at = None;
        } else if self.door_opened_at.is_none() {
            self.door_opened_at = Some(self.minute);
        }
    }

    /// Move the scenario forward by one step.
    pub fn advance(&mut self) {
        self.minute = self.minute.saturating_add(STEP_MINUTES);
        let next = if self.door_opened_at.is_some() {
            (self.temperature_c + DRIFT_PER_STEP).min(DOCK_TEMP)
        } else {
            (self.temperature_c - DRIFT_PER_STEP).max(BASE_TEMP)
        };
        self.temperature_c = round1(next);
        if self.temperature_c > MAX_TEMP {
            self.excursion_minutes += STEP_MINUTES;
        }
        self.history.push(Reading {
            minute: self.minute,
            temperature_c: self.temperature_c,
            door_open: self.door_opened_at.is_some(),
        });
        if self.history.len() > HISTORY_LIMIT {
            self.history.remove(0);
        }
    }

    pub fn snapshot(&self) -> Snapshot {
        let temp = self.temperature_c;
        let humidity = round1((45.0 + (temp - BASE_TEMP) * 4.0).min(90.0));
        let door_open = self.door_opened_at.is_some();
        let door_open_minutes = self.door_opened_at.map_or(0, |at| self.minute - at);

        let cold_status = if temp > MAX_TEMP {
            "critical"
        } else if temp >= WARN_TEMP || humidity > MAX_HUMIDITY {
            "warning"
        } else {
            "normal"
        };

        let mut alerts = Vec::new();
        if temp > MAX_TEMP {
            alerts.push(Alert {
                severity: "critical",
                message: format!(
                    "Cold chain zone is at {temp:.1} °C, above the {MAX_TEMP:.0} °C limit"
                ),
            });
        } else if temp >= WARN_TEMP {
            alerts.push(Alert {
                severity: "warning",
                message: format!(
                    "Cold chain zone is at {temp:.1} °C, close to the {MAX_TEMP:.0} °C limit"
                ),
            });
        }
        if door_open_minutes >= 10 {
            alerts.push(Alert {
                severity: "warning",
                message: format!(
                    "Dock door {DOCK_DOOR} has been open for {door_open_minutes} minutes"
                ),
            });
        }
        if humidity > MAX_HUMIDITY {
            alerts.push(Alert {
                severity: "warning",
                message: format!("Cold chain humidity is {humidity:.0}%, above {MAX_HUMIDITY:.0}%"),
            });
        }
        if self.excursion_minutes > 0 && temp <= MAX_TEMP {
            alerts.push(Alert {
                severity: "warning",
                message: format!(
                    "Temperature is back in range after {} minutes above limit. Hold batches for quality review",
                    self.excursion_minutes
                ),
            });
        }

        let cold_batch_status = if temp > MAX_TEMP {
            "at_risk"
        } else if self.excursion_minutes > 0 {
            "quality_review"
        } else if temp >= WARN_TEMP {
            "watch"
        } else {
            "ok"
        };

        let zone = |id, name, temperature_c, humidity_pct, min_temp_c, max_temp_c| Zone {
            id,
            name,
            temperature_c,
            humidity_pct,
            min_temp_c,
            max_temp_c,
            max_humidity_pct: MAX_HUMIDITY,
            status: "normal",
            dock_door: None,
            door_open: false,
        };
        let batch = |batch_number, product, zone, units, expiry, status| Batch {
            batch_number,
            product,
            zone,
            units,
            expiry,
            status,
        };

        Snapshot {
            simulated: true,
            warehouse: "Hub Ulm",
            minute: self.minute,
            step_minutes: STEP_MINUTES,
            door_open,
            door_open_minutes,
            excursion_minutes: self.excursion_minutes,
            zones: vec![
                Zone {
                    status: cold_status,
                    dock_door: Some(DOCK_DOOR),
                    door_open,
                    ..zone(COLD_ZONE, "Cold chain", temp, humidity, MIN_TEMP, MAX_TEMP)
                },
                zone("ambient", "Ambient pharma", 20.4, 48.0, 15.0, 25.0),
                zone("frozen", "Frozen", -19.8, 40.0, -25.0, -15.0),
            ],
            alerts,
            batches: vec![
                batch(
                    "VX-2041",
                    "Vaccine vials",
                    "Cold chain",
                    1200,
                    "2027-04-30",
                    cold_batch_status,
                ),
                batch(
                    "IN-7783",
                    "Insulin pens",
                    "Cold chain",
                    640,
                    "2027-09-15",
                    cold_batch_status,
                ),
                batch(
                    "DY-1190",
                    "Fresh dairy",
                    "Cold chain",
                    320,
                    "2027-01-12",
                    cold_batch_status,
                ),
                batch(
                    "TB-5520",
                    "Tablets",
                    "Ambient pharma",
                    5000,
                    "2028-06-30",
                    "ok",
                ),
                batch(
                    "FZ-0932",
                    "Frozen ingredients",
                    "Frozen",
                    210,
                    "2027-11-01",
                    "ok",
                ),
            ],
            history: self.history.clone(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cold_statuses(state: &EnvironmentState) -> Vec<&'static str> {
        state
            .snapshot()
            .batches
            .iter()
            .filter(|batch| batch.zone == "Cold chain")
            .map(|batch| batch.status)
            .collect()
    }

    #[test]
    fn open_door_warms_zone_then_flags_batches() {
        let mut state = EnvironmentState::default();
        assert!(state.snapshot().alerts.is_empty());
        state.set_door(true);
        for _ in 0..4 {
            state.advance();
        }
        let snapshot = state.snapshot();
        assert_eq!(snapshot.zones[0].status, "critical");
        assert!(snapshot
            .alerts
            .iter()
            .any(|alert| alert.severity == "critical"));
        assert_eq!(cold_statuses(&state), vec!["at_risk"; 3]);
    }

    #[test]
    fn closing_door_keeps_batches_under_review() {
        let mut state = EnvironmentState::default();
        state.set_door(true);
        for _ in 0..4 {
            state.advance();
        }
        state.set_door(false);
        for _ in 0..6 {
            state.advance();
        }
        assert_eq!(state.snapshot().zones[0].temperature_c, BASE_TEMP);
        assert_eq!(cold_statuses(&state), vec!["quality_review"; 3]);
    }
}
