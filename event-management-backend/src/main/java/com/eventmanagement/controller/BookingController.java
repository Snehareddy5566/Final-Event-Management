
package com.eventmanagement.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventmanagement.entity.Booking;
import com.eventmanagement.repository.BookingRepository;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @PostMapping
    public Booking bookEvent(@RequestBody Booking booking) {
        booking.setBookingDate(LocalDate.now().toString());
        booking.setStatus("Booked");
        return bookingRepository.save(booking);
    }

    @GetMapping("/{userEmail}")
    public List<Booking> getUserBookings(@PathVariable String userEmail) {
        return bookingRepository.findByUserEmail(userEmail);
    }
}