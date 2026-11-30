-- ============================================
-- HOSPITAL MANAGEMENT SYSTEM
-- DATABASE AND TABLE CREATION
-- ============================================

CREATE DATABASE IF NOT EXISTS hospital_db;


USE hospital_db;

CREATE TABLE IF NOT EXISTS patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    address VARCHAR(255)
);

-- ============================================
-- 2. DOCTORS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS doctors (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    consultation_fee DECIMAL(10,2) NOT NULL
);


-- ============================================
-- 3. APPOINTMENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status VARCHAR(30) DEFAULT 'Scheduled',

    CONSTRAINT fk_appointment_patient
        FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id),

    CONSTRAINT fk_appointment_doctor
        FOREIGN KEY (doctor_id)
        REFERENCES doctors(doctor_id)
);


-- ============================================
-- 4. BILLING TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS bills (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    appointment_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    bill_date DATE NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'Pending',

    CONSTRAINT fk_bill_patient
        FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id),

    CONSTRAINT fk_bill_appointment
        FOREIGN KEY (appointment_id)
        REFERENCES appointments(appointment_id)
);

-- =========================================
-- STEP 1: CLEAR OLD / DUPLICATE RECORDS
-- =========================================

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE bills;
TRUNCATE TABLE appointments;
TRUNCATE TABLE patients;
TRUNCATE TABLE doctors;

SET FOREIGN_KEY_CHECKS = 1;


-- =========================================
-- STEP 2: INSERT PATIENTS
-- =========================================

INSERT INTO patients
(name, age, gender, phone, address)
VALUES
('Arjun Kumar', 25, 'Male', '9876543210', 'Bengaluru'),
('Priya Sharma', 32, 'Female', '9876543211', 'Mysuru'),
('Rahul Nair', 45, 'Male', '9876543212', 'Kochi'),
('Sneha Reddy', 28, 'Female', '9876543213', 'Hyderabad'),
('Ananya Rao', 35, 'Female', '9876543214', 'Bengaluru');


-- =========================================
-- STEP 3: INSERT DOCTORS
-- =========================================

INSERT INTO doctors
(name, specialization, phone, consultation_fee)
VALUES
('Dr. Rajesh Kumar', 'Cardiology', '9123456780', 800.00),
('Dr. Meera Nair', 'Dermatology', '9123456781', 600.00),
('Dr. Amit Sharma', 'Neurology', '9123456782', 1000.00),
('Dr. Kavya Reddy', 'Pediatrics', '9123456783', 500.00);


-- =========================================
-- STEP 4: INSERT APPOINTMENTS
-- =========================================

INSERT INTO appointments
(patient_id, doctor_id, appointment_date, appointment_time, status)
VALUES
(1, 1, '2026-11-27', '10:00:00', 'Scheduled'),
(2, 2, '2026-11-27', '11:00:00', 'Scheduled'),
(3, 3, '2026-11-28', '12:00:00', 'Completed'),
(4, 4, '2026-11-28', '14:00:00', 'Scheduled'),
(1, 1, '2026-11-29', '15:00:00', 'Completed');

-- =========================================
-- STEP 5: INSERT BILLS
-- =========================================

INSERT INTO bills
(patient_id, appointment_id, amount, bill_date, payment_status)
VALUES
(1, 1, 800.00, '2026-11-27', 'Pending'),
(2, 2, 600.00, '2026-11-27', 'Paid'),
(3, 3, 1000.00, '2026-11-28', 'Paid'),
(4, 4, 500.00, '2026-11-28', 'Pending'),
(1, 5, 800.00, '2026-11-29', 'Paid');


-- =========================================
-- STEP 6: VERIFY ALL TABLES
-- =========================================

SELECT * FROM patients;
SELECT * FROM doctors;
SELECT * FROM appointments;
SELECT * FROM bills;

-- Query 1: a single report showing the total number of patients, doctors, appointments, paid bills and outstanding bills.

WITH
patient_stats AS (
    SELECT COUNT(*) AS total_patients
    FROM patients ),
doctor_stats AS (
    SELECT COUNT(*) AS total_doctors
    FROM doctors ),
appointment_stats AS (
    SELECT
        COUNT(*) AS total_appointments,
        SUM(status = 'Completed') AS completed_appointments,
        SUM(status = 'Scheduled') AS scheduled_appointments
    FROM appointments ),
billing_stats AS (
    SELECT
        COALESCE(SUM(amount), 0) AS total_billed,
        COALESCE(SUM(
            CASE WHEN payment_status = 'Paid'
            THEN amount ELSE 0 END
        ), 0) AS total_paid,
        COALESCE(SUM(
            CASE WHEN payment_status = 'Pending'
            THEN amount ELSE 0 END
        ), 0) AS outstanding_amount
    FROM bills )
SELECT
    p.total_patients,  d.total_doctors,
    a.total_appointments, a.completed_appointments,
    a.scheduled_appointments, b.total_billed,
    b.total_paid, b.outstanding_amount

FROM patient_stats p
CROSS JOIN doctor_stats d
CROSS JOIN appointment_stats a
CROSS JOIN billing_stats b;

-- Query 2: to identify which doctors have handled the most appointments and how much paid revenue their appointments have generated.

WITH  
appointment_summary AS (
    SELECT  doctor_id, COUNT(*) AS total_appointments,
        SUM(status = 'Completed') AS completed_appointments
    FROM appointments  GROUP BY doctor_id ),
revenue_summary AS (
    SELECT  a.doctor_id,
        SUM( CASE WHEN b.payment_status = 'Paid'
            THEN b.amount ELSE 0 END
        ) AS paid_revenue
    FROM appointments a
    LEFT JOIN bills b ON a.appointment_id = b.appointment_id
    GROUP BY a.doctor_id ),
doctor_performance AS (
    SELECT  d.doctor_id,  d.name AS doctor_name, d.specialization,
        COALESCE(a.total_appointments, 0)
            AS total_appointments,
        COALESCE(a.completed_appointments, 0)
            AS completed_appointments,
        COALESCE(r.paid_revenue, 0)
            AS paid_revenue
     FROM doctors d
    LEFT JOIN appointment_summary a
        ON d.doctor_id = a.doctor_id
    LEFT JOIN revenue_summary r
        ON d.doctor_id = r.doctor_id  )
SELECT  doctor_id, doctor_name,
        specialization, total_appointments,
     completed_appointments, paid_revenue,
    RANK() OVER (
        ORDER BY total_appointments DESC
    ) AS appointment_rank
FROM doctor_performance
ORDER BY appointment_rank, doctor_name;

-- Query 3:a list of patients who still have unpaid bills, including their total outstanding amount.
SELECT
    p.patient_id,
    p.name AS patient_name,
    p.phone,
    COUNT(b.bill_id) AS pending_bill_count,
    SUM(b.amount) AS total_outstanding

FROM patients p

INNER JOIN bills b
    ON p.patient_id = b.patient_id

WHERE b.payment_status = 'Pending'

GROUP BY
    p.patient_id,
    p.name,
    p.phone

HAVING SUM(b.amount) > 0

ORDER BY total_outstanding DESC;

-- Query 4: to compare monthly revenue, see how it changes compared with the previous month, and calculate cumulative revenue.

WITH monthly_revenue AS (
    SELECT
        DATE_FORMAT(bill_date, '%Y-%m') AS revenue_month,
        SUM(amount) AS total_revenue,

        SUM(
            CASE WHEN payment_status = 'Paid'
            THEN amount ELSE 0 END
        ) AS paid_revenue

    FROM bills

    GROUP BY DATE_FORMAT(bill_date, '%Y-%m')
),

revenue_analysis AS (
    SELECT
        revenue_month,
        total_revenue,
        paid_revenue,

        LAG(paid_revenue, 1, 0) OVER (
            ORDER BY revenue_month
        ) AS previous_month_revenue,

        SUM(paid_revenue) OVER (
            ORDER BY revenue_month
            ROWS BETWEEN UNBOUNDED PRECEDING
            AND CURRENT ROW
        ) AS cumulative_paid_revenue

    FROM monthly_revenue
)

SELECT
    revenue_month,
    total_revenue,
    paid_revenue,
    previous_month_revenue,

    paid_revenue - previous_month_revenue
        AS revenue_difference,

    cumulative_paid_revenue

FROM revenue_analysis
ORDER BY revenue_month;

-- Query 5: to prevent accidentally entering a bill for Patient 2 but links it to an appointment belonging to Patient 1.

DROP TRIGGER IF EXISTS validate_bill_before_insert;

DELIMITER $$

CREATE TRIGGER validate_bill_before_insert
BEFORE INSERT ON bills
FOR EACH ROW

BEGIN

    IF NEW.amount <= 0 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
        'Bill amount must be greater than zero';

    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM appointments
        WHERE appointment_id = NEW.appointment_id
        AND patient_id = NEW.patient_id
    ) THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
        'Patient ID does not match the appointment';

    END IF;

END$$

DELIMITER ;



DROP TRIGGER IF EXISTS validate_bill_before_update;

DELIMITER $$

CREATE TRIGGER validate_bill_before_update
BEFORE UPDATE ON bills
FOR EACH ROW

BEGIN

    IF NEW.amount <= 0 THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
        'Bill amount must be greater than zero';

    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM appointments
        WHERE appointment_id = NEW.appointment_id
        AND patient_id = NEW.patient_id
    ) THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
        'Patient ID does not match the appointment';

    END IF;

END$$

DELIMITER ;

INSERT INTO bills
(patient_id, appointment_id, amount, bill_date, payment_status)
VALUES
(2, 1, 800, '2026-11-27', 'Pending');
