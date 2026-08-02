package com.eventmanagement.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventmanagement.entity.Event;
import com.eventmanagement.repository.EventRepository;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:5173")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    @GetMapping("/approved")
    public List<Event> getApprovedEvents() {
        return eventRepository.findByStatus("Approved");
    }

    @PostMapping
    public Event createEvent(@RequestBody Event event) {
        event.setStatus("Pending");
        return eventRepository.save(event);
    }

    @PutMapping("/{id}")
    public Event updateEvent(@PathVariable Long id, @RequestBody Event updatedEvent) {
        Event event = eventRepository.findById(id).orElseThrow();

        event.setName(updatedEvent.getName());
        event.setDate(updatedEvent.getDate());
        event.setLocation(updatedEvent.getLocation());
        event.setPrice(updatedEvent.getPrice());

        return eventRepository.save(event);
    }

    @DeleteMapping("/{id}")
    public String deleteEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return "Event deleted successfully";
    }

    @PutMapping("/{id}/approve")
    public Event approveEvent(@PathVariable Long id) {
        Event event = eventRepository.findById(id).orElseThrow();
        event.setStatus("Approved");
        return eventRepository.save(event);
    }

    @DeleteMapping("/{id}/reject")
    public String rejectEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return "Event rejected successfully";
    }
}
