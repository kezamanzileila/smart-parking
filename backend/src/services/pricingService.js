import { query } from '../config/database.js';
import { differenceInHours, differenceInMinutes, parseISO } from 'date-fns';

// Calculate parking cost based on pricing rules
export const calculateParkingCost = async (slotId, startTime, endTime) => {
    try {
        // Get slot and lot information
        const slotResult = await query(
            `SELECT ps.zone, ps.lot_id, pl.name as lot_name
       FROM parking_slots ps
       JOIN parking_lots pl ON ps.lot_id = pl.lot_id
       WHERE ps.slot_id = $1`,
            [slotId]
        );

        if (slotResult.rows.length === 0) {
            throw new Error('Slot not found');
        }

        const slot = slotResult.rows[0];
        const start = parseISO(startTime);
        const end = parseISO(endTime);

        // Calculate duration
        const totalMinutes = differenceInMinutes(end, start);
        const totalHours = Math.ceil(totalMinutes / 60);

        if (totalHours <= 0) {
            throw new Error('Invalid time range');
        }

        // Get applicable pricing rules
        const rulesResult = await query(
            `SELECT * FROM pricing_rules
       WHERE is_active = true
       AND (lot_id = $1 OR lot_id IS NULL)
       AND (zone = $2 OR zone IS NULL)
       ORDER BY 
         CASE WHEN lot_id IS NOT NULL THEN 1 ELSE 2 END,
         CASE WHEN zone IS NOT NULL THEN 1 ELSE 2 END,
         pricing_type DESC`,
            [slot.lot_id, slot.zone]
        );

        let totalCost = 0;

        if (rulesResult.rows.length === 0) {
            // Default rate if no rules found
            const defaultRate = 5.00; // Default $5 per hour
            totalCost = defaultRate * totalHours;
        } else {
            // Apply pricing rules
            const baseRule = rulesResult.rows.find(r => r.pricing_type === 'hourly') || rulesResult.rows[0];
            totalCost = baseRule.base_rate * totalHours;

            // Check for peak hour surcharges
            const peakRule = rulesResult.rows.find(r => r.pricing_type === 'peak');
            if (peakRule) {
                const startHour = start.getHours();
                const peakStart = peakRule.start_time ? parseInt(peakRule.start_time.split(':')[0]) : 8;
                const peakEnd = peakRule.end_time ? parseInt(peakRule.end_time.split(':')[0]) : 18;

                if (startHour >= peakStart && startHour < peakEnd) {
                    // Apply peak surcharge (e.g., 50% increase)
                    totalCost += totalCost * 0.5;
                }
            }

            // Check for off-peak discounts
            const offPeakRule = rulesResult.rows.find(r => r.pricing_type === 'off_peak');
            if (offPeakRule) {
                const startHour = start.getHours();
                if (startHour >= 22 || startHour < 6) {
                    // Apply off-peak discount
                    totalCost = totalCost * 0.7; // 30% discount
                }
            }
        }

        return {
            estimated_cost: parseFloat(totalCost.toFixed(2)),
            duration_hours: totalHours,
            duration_minutes: totalMinutes
        };
    } catch (error) {
        console.error('Error calculating parking cost:', error);
        throw error;
    }
};

// Get all active pricing rules for a lot
export const getPricingRules = async (lotId) => {
    const result = await query(
        `SELECT * FROM pricing_rules
     WHERE (lot_id = $1 OR lot_id IS NULL)
     AND is_active = true
     ORDER BY pricing_type, zone`,
        [lotId]
    );

    return result.rows;
};

// Create or update pricing rule
export const upsertPricingRule = async (ruleData) => {
    const {
        rule_id,
        name,
        lot_id,
        zone,
        pricing_type,
        base_rate,
        start_time,
        end_time,
        days_of_week,
        is_active
    } = ruleData;

    if (rule_id) {
        // Update existing rule
        const result = await query(
            `UPDATE pricing_rules
       SET name = $1, lot_id = $2, zone = $3, pricing_type = $4,
           base_rate = $5, start_time = $6, end_time = $7,
           days_of_week = $8, is_active = $9
       WHERE rule_id = $10
       RETURNING *`,
            [name, lot_id, zone, pricing_type, base_rate, start_time, end_time, days_of_week, is_active, rule_id]
        );
        return result.rows[0];
    } else {
        // Create new rule
        const result = await query(
            `INSERT INTO pricing_rules (name, lot_id, zone, pricing_type, base_rate, start_time, end_time, days_of_week, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
            [name, lot_id, zone, pricing_type, base_rate, start_time, end_time, days_of_week, is_active]
        );
        return result.rows[0];
    }
};

export default {
    calculateParkingCost,
    getPricingRules,
    upsertPricingRule
};
