import { Component, OnInit } from '@angular/core';
import { WebsiteService } from '../../services/website.service';
import { Observable } from 'rxjs';
import { Website } from '../../interfaces/website.interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer implements OnInit {

  website$!: Observable<Website>;
  public currentYear!: number; 

  constructor(private websiteService: WebsiteService) {}

  ngOnInit(): void {
    this.website$ = this.websiteService.load();
    this.currentYear = new Date().getFullYear();
  }
}
