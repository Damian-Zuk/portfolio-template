import { Component, OnInit  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from "@ngx-translate/core";
import { Observable } from 'rxjs';
import { ProfileService } from '../../services/profile.service';
import { Profile } from '../../interfaces/profile.interface';

@Component({
  selector: 'app-contact-page',
  imports: [TranslatePipe, CommonModule],
  templateUrl: './contact-page.html',
  styleUrl: './contact-page.scss',
})
export class ContactPage implements OnInit {

  public profile$!: Observable<Profile>;
  public timeLabel!: string;

  constructor(
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.profile$ = this.profileService.getProfile();
  }
}
